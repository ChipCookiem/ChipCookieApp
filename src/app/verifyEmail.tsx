import React, { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import ResetPassword from "./reset-password";

export default function VerifyEmail() {
  const { email, access_token, error_code, token_hash, type, message } =
    useLocalSearchParams<{
      email?: string;
      access_token?: string;
      error_code?: string;
      token_hash?: string;
      type?: string;
      message?: string;
    }>();
  const hashParams = useMemo(() => {
    if (typeof window === "undefined") return new URLSearchParams();
    const hash = window.location.hash.startsWith("#")
      ? window.location.hash.slice(1)
      : window.location.hash;
    return new URLSearchParams(hash);
  }, []);

  const openedFromEmailLink = Boolean(
    access_token ||
      token_hash ||
      error_code ||
      message ||
      hashParams.get("access_token") ||
      hashParams.get("token_hash") ||
      hashParams.get("message") ||
      hashParams.get("error") ||
      hashParams.get("error_code"),
  );
  const resolvedMessage = String(message || hashParams.get("message") || "").toLowerCase();
  const resolvedType = type || hashParams.get("type") || "";
  const isEmailChangeFlow =
    resolvedType === "email_change" ||
    Boolean(hashParams.get("new_email")) ||
    resolvedMessage.includes("confirm link sent to the other email") ||
    resolvedMessage.includes("confirmation link accepted");
  const isRecoveryFlow = resolvedType === "recovery";

  if (isRecoveryFlow) {
    return <ResetPassword />;
  }

  return (
    <View style={styles.screen}>
      <View style={styles.card}>
        {openedFromEmailLink ? (
          <>
            <Text style={styles.title}>
              {isEmailChangeFlow
                ? "Thanks for confirming your email change!"
                : "Thanks for verifying your account!"}
            </Text>
            <Text style={styles.subtitle}>
              {isEmailChangeFlow
                ? "To finish your email update, this confirmation must be completed from both your old email and your new email inbox."
                : "You are all set. Please return to the ChipCookie app to sign in."}
            </Text>
            <Text style={styles.subtitleMuted}>
              {isEmailChangeFlow
                ? "Both confirmation links are required before the change is fully applied."
                : "This browser page only confirms your email."}
            </Text>
          </>
        ) : (
          <>
            <Text style={styles.title}>Verification email sent!</Text>
            <Text style={styles.subtitle}>
              We sent a verification link to {String(email ?? "your email")}. Open it on your device to confirm your account.
            </Text>
          </>
        )}

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    padding: 18,
  },
  card: {
    backgroundColor: "#F3E7D3",
    borderRadius: 22,
    padding: 22,
  },

  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#3B2A1A",
    textAlign: "center",
  },

  subtitle: {
    fontSize: 13,
    color: "#5C4A3A",
    textAlign: "center",
    marginTop: 14,
    marginBottom: 2,
  },
  subtitleMuted: {
    fontSize: 12,
    color: "#7A6A5A",
    textAlign: "center",
    marginTop: 8,
  },

});
