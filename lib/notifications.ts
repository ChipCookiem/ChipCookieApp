import Constants from "expo-constants";
import { Platform } from "react-native";
import { isExpoGo } from "./isExpoGo";
import { getSessionSafe, supabase } from "./supabase";

type NotificationsModule = typeof import("expo-notifications");

function loadNotifications(): NotificationsModule | null {
  if (Platform.OS === "web" || isExpoGo()) return null;
  return require("expo-notifications") as NotificationsModule;
}

export function configureNotifications() {
  const Notifications = loadNotifications();
  if (!Notifications) return;

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });

  if (Platform.OS === "android") {
    void Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
    });
  }
}

type SendResult = { sent: number; attempted: number };

function isMissingSchemaObject(error: unknown) {
  if (!error || typeof error !== "object") return false;
  const code = (error as { code?: string }).code;
  return code === "42P01" || code === "42703";
}

export async function registerForPushNotificationsAsync() {
  const Notifications = loadNotifications();
  if (!Notifications) return null;

  const existingPermissions = await Notifications.getPermissionsAsync();
  let finalStatus = existingPermissions.status;

  if (finalStatus !== "granted") {
    const requested = await Notifications.requestPermissionsAsync();
    finalStatus = requested.status;
  }

  if (finalStatus !== "granted") return null;

  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ??
    Constants.easConfig?.projectId ??
    process.env.EXPO_PUBLIC_EAS_PROJECT_ID;

  if (!projectId) {
    console.warn(
      "Push token setup skipped: missing EAS projectId (set EXPO_PUBLIC_EAS_PROJECT_ID).",
    );
    return null;
  }

  try {
    const tokenResponse = await Notifications.getExpoPushTokenAsync({ projectId });
    return tokenResponse.data;
  } catch (error) {
    console.warn("Could not get Expo push token:", error);
    return null;
  }
}

export async function syncCurrentUserPushToken() {
  const { data: sessionData } = await getSessionSafe();
  const user = sessionData.session?.user;
  if (!user) return null;

  const token = await registerForPushNotificationsAsync();
  if (!token) return null;

  // Always store in auth metadata.
  await supabase.auth.updateUser({
    data: { ...(user.user_metadata ?? {}), expo_push_token: token },
  });

  // Best-effort table storage if project has a dedicated table.
  const { error } = await supabase.from("user_push_tokens").upsert(
    {
      user_id: user.id,
      expo_push_token: token,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );
  if (error && !isMissingSchemaObject(error)) {
    console.warn("Push token upsert failed:", error.message);
  }

  return token;
}

async function sendExpoPush(
  token: string,
  title: string,
  body: string,
  data?: Record<string, unknown>,
) {
  const response = await fetch("https://exp.host/--/api/v2/push/send", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      to: token,
      sound: "default",
      title,
      body,
      data,
    }),
  });
  return response.ok;
}

function isExpoPushToken(value: string | null | undefined): value is string {
  return !!value && value.startsWith("ExponentPushToken[");
}

function getTokenFromOrderNotes(notes: string | null | undefined) {
  if (!notes) return null;
  const prefix = "push_token:";
  if (notes.startsWith(prefix)) {
    const token = notes.slice(prefix.length).trim();
    return isExpoPushToken(token) ? token : null;
  }
  return null;
}

async function getTokensForUser(
  userId: string,
  email: string | null,
  fallbackToken?: string | null,
) {
  const tokens = new Set<string>();
  if (isExpoPushToken(fallbackToken)) tokens.add(fallbackToken);

  // 1) Dedicated token table (if exists)
  const { data: tableData, error: tableError } = await supabase
    .from("user_push_tokens")
    .select("expo_push_token")
    .eq("user_id", userId);
  if (!tableError && tableData?.length) {
    for (const row of tableData) {
      const token = row?.expo_push_token as string | undefined;
      if (token?.startsWith("ExponentPushToken[")) tokens.add(token);
    }
  }

  // 2) Fallback via users_view if it exposes a push token column
  const userViewById = await supabase
    .from("users_view")
    .select("expo_push_token")
    .eq("id", userId)
    .maybeSingle();
  if (!userViewById.error && userViewById.data?.expo_push_token) {
    tokens.add(userViewById.data.expo_push_token);
  }

  if (email) {
    const userViewByEmail = await supabase
      .from("users_view")
      .select("expo_push_token")
      .eq("email", email)
      .maybeSingle();
    if (!userViewByEmail.error && userViewByEmail.data?.expo_push_token) {
      tokens.add(userViewByEmail.data.expo_push_token);
    }
  }

  return [...tokens];
}

export async function sendOrderStatusNotification(params: {
  userId: string;
  email: string | null;
  orderId: number;
  newStatus: string;
  notes?: string | null;
  orderNumber?: string | number | null;
}): Promise<SendResult> {
  const { userId, email, orderId, newStatus, notes } = params;
  const fallbackToken = getTokenFromOrderNotes(notes);
  const tokens = await getTokensForUser(userId, email, fallbackToken);
  if (!tokens.length) return { sent: 0, attempted: 0 };

  const label = String(params.orderNumber ?? orderId);
  let body = `Order #${label} was updated.`;
  if (newStatus === "approved")
    body = `Your order #${label} was accepted! ChipCookie is getting started.`;
  if (newStatus === "making")
    body = `Your order #${label} is being made now.`;
  if (newStatus === "completed")
    body = `Your order #${label} is ready for pickup!`;
  if (newStatus === "cancelled" || newStatus === "canceled" || newStatus === "rejected")
    body = `Your order #${label} was canceled. Message @chipcookiem on Instagram if you have questions.`;

  let sent = 0;
  for (const token of tokens) {
    const ok = await sendExpoPush(token, "ChipCookie", body, {
      orderId,
      status: newStatus,
    });
    if (ok) sent += 1;
  }
  return { sent, attempted: tokens.length };
}

let localHandlerReady = false;

export async function showLocalOrderNotification(title: string, body: string) {
  if (Platform.OS === "web") return;
  try {
    const Notifications = require("expo-notifications") as NotificationsModule;
    if (!localHandlerReady) {
      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowBanner: true,
          shouldShowList: true,
          shouldPlaySound: true,
          shouldSetBadge: false,
        }),
      });
      localHandlerReady = true;
    }
    await Notifications.scheduleNotificationAsync({
      content: { title, body, sound: "default" },
      trigger: null,
    });
  } catch (error) {
    console.warn("Could not show order notification", error);
  }
}

export async function notifyAdminsOfNewOrder(params: {
  orderNumber: string;
  cookieCount: number;
  pickupAt: Date;
}) {
  const { data: adminRows, error } = await supabase
    .from("admins")
    .select("user_id");
  if (error || !adminRows?.length) return;

  const pickup = params.pickupAt.toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
  const title = "New ChipCookie order";
  const body = `Order #${params.orderNumber} • ${params.cookieCount} cookies • pickup ${pickup}`;

  for (const row of adminRows) {
    const tokens = await getTokensForUser(row.user_id, null);
    for (const token of tokens) {
      await sendExpoPush(token, title, body, {
        orderNumber: params.orderNumber,
      });
    }
  }
}
