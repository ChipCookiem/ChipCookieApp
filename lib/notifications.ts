import * as Notifications from "expo-notifications";
import Constants from "expo-constants";
import { Platform } from "react-native";
import { getSessionSafe, supabase } from "./supabase";

type SendResult = { sent: number; attempted: number };
let canUseUserPushTokensTable = true;
let warnedMissingPushTokenTable = false;

function isMissingSchemaObject(error: unknown) {
  if (!error || typeof error !== "object") return false;
  const typed = error as { code?: string; message?: string };
  const code = typed.code ?? "";
  const message = (typed.message ?? "").toLowerCase();
  return (
    code === "42P01" ||
    code === "42703" ||
    code === "PGRST205" ||
    message.includes("could not find the table") ||
    message.includes("schema cache")
  );
}

export async function registerForPushNotificationsAsync() {
  if (Platform.OS === "web") return null;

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

export function shouldUseRealtimeLocalFallbackNotifications() {
  // Expo Go cannot receive true background remote pushes in many flows,
  // so we keep realtime-local fallback only there.
  return Constants.appOwnership === "expo";
}

export function buildOrderStatusNotificationBody(
  statusRaw: string,
  orderId: number | string,
) {
  const status = String(statusRaw ?? "").toLowerCase();
  if (status === "approved") return `Your order #${orderId} has been approved.`;
  if (status === "completed") return "Your order is ready!";
  if (status === "rejected") {
    return `Your order #${orderId} was rejected. Please contact support if needed.`;
  }
  if (status === "cancelled") return `Your order #${orderId} was cancelled.`;
  return `Order #${orderId} status changed to ${status || "updated"}.`;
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
  if (canUseUserPushTokensTable) {
    const { error } = await supabase.from("user_push_tokens").upsert(
      {
        user_id: user.id,
        expo_push_token: token,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" },
    );

    if (error) {
      if (isMissingSchemaObject(error)) {
        canUseUserPushTokensTable = false;
        if (!warnedMissingPushTokenTable) {
          warnedMissingPushTokenTable = true;
          console.warn(
            "Push token table not found; continuing with metadata-based tokens only.",
          );
        }
      } else {
        console.warn("Push token upsert failed:", error.message);
      }
    }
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
  if (!response.ok) return false;

  try {
    const payload = (await response.json()) as {
      data?: { status?: string; details?: { error?: string } };
      errors?: Array<{ message?: string }>;
    };

    const status = payload?.data?.status;
    if (status === "ok") return true;

    const detailsError = payload?.data?.details?.error;
    const genericError = payload?.errors?.[0]?.message;
    if (detailsError || genericError) {
      console.warn("Expo push ticket rejected:", detailsError ?? genericError);
    }
    return false;
  } catch {
    // If Expo returned non-JSON unexpectedly, treat request as failed.
    return false;
  }
}

function isExpoPushToken(value: string | null | undefined) {
  return !!value && value.startsWith("ExponentPushToken[");
}

function getTokenFromOrderNotes(notes: string | null | undefined) {
  if (!notes) return null;
  const match = notes.match(/push_token:(ExponentPushToken\[[^\]]+\])/);
  if (match?.[1] && isExpoPushToken(match[1])) return match[1];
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
  if (canUseUserPushTokensTable) {
    const { data: tableData, error: tableError } = await supabase
      .from("user_push_tokens")
      .select("expo_push_token")
      .eq("user_id", userId);
    if (!tableError && tableData?.length) {
      for (const row of tableData) {
        const token = row?.expo_push_token as string | undefined;
        if (token?.startsWith("ExponentPushToken[")) tokens.add(token);
      }
    } else if (tableError && isMissingSchemaObject(tableError)) {
      canUseUserPushTokensTable = false;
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
}): Promise<SendResult> {
  const { userId, email, orderId, newStatus, notes } = params;
  const fallbackToken = getTokenFromOrderNotes(notes);
  const tokens = await getTokensForUser(userId, email, fallbackToken);
  if (!tokens.length) return { sent: 0, attempted: 0 };

  const body = buildOrderStatusNotificationBody(newStatus, orderId);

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
