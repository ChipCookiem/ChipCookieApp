import * as Linking from "expo-linking";
import { Platform } from "react-native";

export type UserMetadata = Record<string, unknown> | null | undefined;

function readMetaString(metadata: UserMetadata, key: string) {
  const value = metadata?.[key];
  return typeof value === "string" ? value.trim() : "";
}

/** Display name from Supabase auth user metadata. */
export function customerNameFromMetadata(metadata: UserMetadata) {
  const direct =
    readMetaString(metadata, "name") || readMetaString(metadata, "full_name");
  if (direct) return direct;

  const first = readMetaString(metadata, "first_name");
  const last = readMetaString(metadata, "last_name");
  return [first, last].filter(Boolean).join(" ");
}

export function customerNameFromUser(user: {
  user_metadata?: UserMetadata;
} | null | undefined) {
  return customerNameFromMetadata(user?.user_metadata);
}

/** Keep signup first/last name metadata in sync with the saved display name. */
export function metadataForCustomerName(name: string) {
  const trimmed = name.trim().replace(/\s+/g, " ");
  const parts = trimmed.split(" ").filter(Boolean);
  const first_name = parts[0] ?? "";
  const last_name = parts.slice(1).join(" ");
  return {
    name: trimmed,
    full_name: trimmed,
    first_name,
    last_name,
  };
}

export function emailsMatch(a: string, b: string) {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

export function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function getEmailChangeRedirectUrl() {
  const configuredRedirect = process.env.EXPO_PUBLIC_EMAIL_REDIRECT_URL?.trim();
  const fallbackRedirect = Linking.createURL("/verifyEmail");
  return configuredRedirect || fallbackRedirect;
}

export function getPasswordResetRedirectUrl() {
  const configuredRedirect =
    process.env.EXPO_PUBLIC_PASSWORD_RESET_REDIRECT_URL?.trim();
  const fallbackRedirect =
    Platform.OS === "web"
      ? Linking.createURL("/reset-password")
      : __DEV__
        ? "http://localhost:8081/reset-password"
        : "chipcookie://reset-password";
  return configuredRedirect || fallbackRedirect;
}

export function isMissingCustomerNameColumn(error: unknown) {
  if (!error || typeof error !== "object") return false;
  const code = (error as { code?: string }).code;
  const message = String((error as { message?: string }).message ?? "");
  return (
    code === "42703" ||
    code === "PGRST204" ||
    /customer_name/i.test(message)
  );
}

export function orderCustomerName(order: {
  customer_name?: string | null;
  users_view?: {
    email?: string | null;
    raw_user_meta_data?: UserMetadata;
  } | null;
}) {
  const stored = order.customer_name?.trim();
  if (stored) return stored;
  return customerNameFromMetadata(order.users_view?.raw_user_meta_data);
}
