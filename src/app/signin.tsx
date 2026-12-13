import { ensureAllowlistedAdmin, isAdminEmail } from "@/lib/admin";
import { supabase } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const MODAL_COLORS = {
  BEIGE: "#F3E7D3",
  BROWN: "#6B3F1D",
  DARK: "#3B2A1A",
  WHITE: "#FFFFFF",
};

export default function SignIn() {
  // Form state for auth and recovery interactions.
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [noticeModalVisible, setNoticeModalVisible] = useState(false);
  const [noticeTitle, setNoticeTitle] = useState("");
  const [noticeBody, setNoticeBody] = useState("");

  function showNoticeModal(title: string, body: string) {
    setNoticeTitle(title);
    setNoticeBody(body);
    setNoticeModalVisible(true);
  }

  async function handleSignIn() {
    // Basic client-side validation before attempting auth.
    if (!email.trim() || !password) {
      Alert.alert("Missing info", "Enter email and password.");
      return;
    }

    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    setLoading(false);

    if (error) {
      // Normalize common backend/network errors into user-friendly messages.
      let message = error.message;
      if (message.includes("Network request failed")) {
        message =
          "Could not reach the server. Check your internet connection and that EXPO_PUBLIC_SUPABASE_URL in .env points to your real Supabase project (e.g. https://xxx.supabase.co), not localhost.";
      } else if (message.toLowerCase().includes("email not confirmed")) {
        message =
          "This email is not confirmed yet. In Supabase go to Authentication → Users, open chipcookiem@gmail.com, and confirm it (or turn off Confirm email).";
      } else if (message.includes("Invalid login credentials")) {
        message =
          "Invalid email or password. Use chipcookiem@gmail.com. If that user is missing, create it in Supabase → Authentication → Users → Add user (auto-confirm).";
      }
      Alert.alert("Login failed", message);
      return;
    }

    const signedInEmail =
      data.user?.email ?? data.session?.user?.email ?? email.trim();
    const userId = data.user?.id ?? data.session?.user?.id;

    if (isAdminEmail(signedInEmail)) {
      const dbAdmin = await ensureAllowlistedAdmin(userId, signedInEmail);
      if (dbAdmin) {
        router.replace("/admin/tabs/orders");
        return;
      }
      Alert.alert(
        "Admin portal not ready",
        "You signed in, but this account is not in the admins table. In Supabase SQL Editor run:\n\ninsert into public.admins (user_id)\nselect id from auth.users\nwhere lower(email) = 'chipcookiem@gmail.com'\non conflict (user_id) do nothing;\n\nThen sign in again.",
      );
      return;
    }

    router.replace("/(tabs)/menu");
  }

  async function handleForgotPassword() {
    // Password reset requires an email and a redirect target.
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      showNoticeModal(
        "Enter email",
        "Type your email first, then tap Forgot password.",
      );
      return;
    }

    setSendingReset(true);
    const configuredRedirect =
      process.env.EXPO_PUBLIC_PASSWORD_RESET_REDIRECT_URL?.trim();
    const fallbackRedirect =
      Platform.OS === "web"
        ? Linking.createURL("/reset-password")
        : __DEV__
          ? "http://localhost:8081/reset-password"
          : "chipcookie://reset-password";
    const redirectTo = configuredRedirect || fallbackRedirect;

    const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
      redirectTo,
    });
    setSendingReset(false);

    if (error) {
      showNoticeModal("Could not send reset link", error.message);
      return;
    }

    showNoticeModal(
      "Check your email",
      "If an account exists for this email, we sent a password reset link.",
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <Modal
        transparent
        visible={noticeModalVisible}
        animationType="fade"
        onRequestClose={() => setNoticeModalVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setNoticeModalVisible(false)}
        >
          <Pressable style={styles.modalCard} onPress={(e) => e.stopPropagation()}>
            <Text style={styles.modalTitle}>{noticeTitle}</Text>
            <Text style={styles.modalBody}>{noticeBody}</Text>
            <Pressable
              style={({ pressed }) => [
                styles.modalBtnPrimary,
                pressed && { opacity: 0.9 },
              ]}
              onPress={() => setNoticeModalVisible(false)}
            >
              <Text style={styles.modalBtnPrimaryText}>OK</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      <View style={styles.card}>
        {/* Header and primary auth form. */}
        <Text style={styles.title}>Welcome Back</Text>
        <Text style={styles.subtitle}>Sign in to ChipCookie</Text>

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          placeholder="you@example.com"
          placeholderTextColor="#7A6A5A"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
        />

        <Text style={styles.label}>Password</Text>
        <View style={styles.passwordRow}>
          <TextInput
            style={styles.passwordInput}
            placeholder="••••••••"
            placeholderTextColor="#7A6A5A"
            value={password}
            secureTextEntry={!showPassword}
            onChangeText={setPassword}
            textAlignVertical="center"
            multiline={false}
          />

          <Pressable
            onPress={() => setShowPassword((v) => !v)}
            style={styles.eyeButton}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={
              showPassword ? "Hide password" : "Show password"
            }
          >
            <Ionicons
              name={showPassword ? "eye" : "eye-off"}
              size={20}
              color="#6B3F1D"
            />
          </Pressable>
        </View>
        <Pressable onPress={handleForgotPassword} disabled={sendingReset}>
          <Text style={styles.forgotLink}>
            {sendingReset ? "Sending reset link..." : "Forgot password?"}
          </Text>
        </Pressable>

        {/* Primary sign-in action. */}
        <Pressable
          style={({ pressed }) => [styles.button, pressed && { opacity: 0.85 }]}
          onPress={handleSignIn}
        >
          <Text style={styles.buttonText}>
            {loading ? "Signing in..." : "Sign In"}
          </Text>
        </Pressable>

        {/* Secondary action for first-time users. */}
        <Pressable
          onPress={() => router.push("/(tabs)/signup")}
        >
          <Text style={styles.link}>Create an account</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FFFFFF", // white
    justifyContent: "center",
    padding: 18,
  },

  card: {
    backgroundColor: "#F3E7D3", // beige
    borderRadius: 22,
    padding: 22,
  },

  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#3B2A1A", // dark
    textAlign: "center",
  },

  subtitle: {
    fontSize: 13,
    color: "#5C4A3A",
    textAlign: "center",
    marginBottom: 18,
  },

  label: {
    color: "#3B2A1A",
    fontWeight: "600",
    marginTop: 10,
    marginBottom: 4,
  },

  input: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#D7C3A6",
  },

  button: {
    backgroundColor: "#6B3F1D", // brown
    borderRadius: 14,
    paddingVertical: 14,
    marginTop: 18,
    alignItems: "center",
  },

  buttonText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 16,
  },

  link: {
    textAlign: "center",
    marginTop: 14,
    color: "#6B3F1D",
    fontWeight: "700",
  },
  forgotLink: {
    textAlign: "left",
    marginTop: 8,
    color: "#6B3F1D",
    fontWeight: "700",
  },
  passwordRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#D7C3A6",
    height: 48,
  },

  passwordInput: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 0,
    fontSize: 16,
  },

  eyeButton: {
    paddingHorizontal: 12,
    height: "100%",
    justifyContent: "center",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(23,17,10,0.45)",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  modalCard: {
    backgroundColor: MODAL_COLORS.BEIGE,
    borderRadius: 20,
    padding: 20,
    borderWidth: 2,
    borderColor: "rgba(107,63,29,0.2)",
  },
  modalTitle: {
    color: MODAL_COLORS.DARK,
    fontSize: 22,
    fontWeight: "900",
    textAlign: "center",
  },
  modalBody: {
    marginTop: 10,
    color: "rgba(59,42,26,0.86)",
    textAlign: "center",
    fontSize: 15,
    lineHeight: 21,
    fontWeight: "600",
  },
  modalBtnPrimary: {
    marginTop: 18,
    width: "100%",
    backgroundColor: MODAL_COLORS.BROWN,
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: "center",
  },
  modalBtnPrimaryText: {
    color: MODAL_COLORS.WHITE,
    fontSize: 16,
    fontWeight: "900",
  },
});
