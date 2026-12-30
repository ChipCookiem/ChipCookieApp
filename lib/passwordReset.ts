import * as Linking from "expo-linking";
import { Platform } from "react-native";
import { supabase } from "./supabase";

/**
 * Redirect target used by resetPasswordForEmail.
 * Must be allowlisted in the Supabase Auth redirect URL settings.
 */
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

/** Sends a Supabase recovery email. Does not change the password. */
export async function requestPasswordResetEmail(email: string) {
  const trimmedEmail = email.trim();
  if (!trimmedEmail) {
    return {
      data: { user: null, session: null },
      error: { message: "Enter an email address first." },
    };
  }

  return supabase.auth.resetPasswordForEmail(trimmedEmail, {
    redirectTo: getPasswordResetRedirectUrl(),
  });
}
