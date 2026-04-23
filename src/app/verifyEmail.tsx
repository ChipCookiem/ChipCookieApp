import { supabase } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useMemo } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ResetPassword from "./reset-password";

// Screen for "check your email" after signup, or success after they tap the verify link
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
  // On web, Supabase also puts some tokens in the #hash — parse that here
  const hashParams = useMemo(() => {
    if (typeof window === "undefined") return new URLSearchParams();
    const hash = window.location.hash.startsWith("#")
      ? window.location.hash.slice(1)
      : window.location.hash;
    return new URLSearchParams(hash);
  }, []);

  // True when they actually opened a link (vs only seeing "we sent you an email")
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

  // recovery = reset password: show the reset form, not the verify text
  if (isRecoveryFlow) {
    return <ResetPassword />;
  }

  // goToWelcomeHome and goToSignIn sign out (unless you landed from a link) then navigate
  async function goToWelcomeHome() {
    if (!openedFromEmailLink) {
      await supabase.auth.signOut();
    }
    router.replace("/(tabs)/account");
  }

  async function goToSignIn() {
    if (!openedFromEmailLink) {
      await supabase.auth.signOut();
    }
    router.replace("/(tabs)/signin");
  }

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <View style={styles.topBar}>
        <Pressable
          style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.7 }]}
          onPress={() => void goToWelcomeHome()}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Back to sign in"
        >
          <Ionicons name="arrow-back" size={24} color="#6B3F1D" />
        </Pressable>
        <Text style={styles.topBarTitle}>Email verification</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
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
                We sent a verification link to{" "}
                {String(email ?? "your email")}. Open it to confirm your
                account.
              </Text>
            </>
          )}

          <Pressable
            style={({ pressed }) => [
              styles.primaryBtn,
              pressed && { opacity: 0.9 },
            ]}
            onPress={() => void goToSignIn()}
          >
            <Text style={styles.primaryBtnText}>Sign in</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FFFBF7",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#D7C3A6",
    backgroundColor: "#FFFBF7",
  },
  backBtn: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  topBarTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#3B2A1A",
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 18,
    justifyContent: "center",
  },
  card: {
    backgroundColor: "#F3E7D3",
    borderRadius: 22,
    padding: 22,
    borderWidth: 1,
    borderColor: "#E7D7C2",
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
    lineHeight: 20,
  },
  subtitleMuted: {
    fontSize: 12,
    color: "#7A6A5A",
    textAlign: "center",
    marginTop: 8,
    lineHeight: 18,
  },
  primaryBtn: {
    marginTop: 22,
    backgroundColor: "#6B3F1D",
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
  },
  primaryBtnText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 16,
  },
});
