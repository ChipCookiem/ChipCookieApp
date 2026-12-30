import { supabase } from "@/lib/supabase";
import * as Linking from "expo-linking";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function paramsFromSegment(url: string, separator: "?" | "#") {
  const index = url.indexOf(separator);
  if (index < 0) return new URLSearchParams();
  const value = url.slice(index + 1);
  if (!value) return new URLSearchParams();
  const normalized = value.includes("?") ? value.slice(0, value.indexOf("?")) : value;
  return new URLSearchParams(normalized);
}

function firstString(...values: Array<string | null | undefined>) {
  return values.find((v): v is string => typeof v === "string" && v.length > 0);
}

export default function ResetPassword() {
  const params = useLocalSearchParams<{
    access_token?: string;
    refresh_token?: string;
    code?: string;
    type?: string;
    error?: string;
    error_description?: string;
  }>();
  const hashParams = useMemo(() => {
    if (typeof window === "undefined" || !window.location?.hash) {
      return new URLSearchParams();
    }
    const hash = window.location.hash.startsWith("#")
      ? window.location.hash.slice(1)
      : window.location.hash;
    return new URLSearchParams(hash);
  }, []);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [preparing, setPreparing] = useState(true);
  const [recoveryReady, setRecoveryReady] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function establishRecoveryFromTokens(
      accessToken?: string,
      refreshToken?: string,
      code?: string,
    ) {
      if (accessToken && refreshToken) {
        const { error } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });
        if (error) throw error;
        return true;
      }
      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) throw error;
        return true;
      }
      return false;
    }

    async function establishRecoveryFromUrl(url: string) {
      const queryParams = paramsFromSegment(url, "?");
      const urlHashParams = paramsFromSegment(url, "#");
      return establishRecoveryFromTokens(
        firstString(
          params.access_token,
          hashParams.get("access_token"),
          queryParams.get("access_token"),
          urlHashParams.get("access_token"),
        ),
        firstString(
          params.refresh_token,
          hashParams.get("refresh_token"),
          queryParams.get("refresh_token"),
          urlHashParams.get("refresh_token"),
        ),
        firstString(
          params.code,
          hashParams.get("code"),
          queryParams.get("code"),
          urlHashParams.get("code"),
        ),
      );
    }

    async function prepareRecoverySession() {
      try {
        const initialUrl = (await Linking.getInitialURL()) ?? "";
        const established = await establishRecoveryFromUrl(initialUrl);
        if (!mounted) return;
        if (established) {
          setRecoveryReady(true);
          setFormError(null);
          return;
        }

        const linkError = firstString(
          params.error_description,
          params.error,
          hashParams.get("error_description"),
          hashParams.get("error"),
        );
        if (linkError) {
          setFormError(`Reset link invalid: ${linkError}`);
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : "Please request a new reset link.";
        if (mounted) setFormError(`Reset link invalid: ${message}`);
      } finally {
        if (mounted) setPreparing(false);
      }
    }

    const { data: authSub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY" && mounted) {
        setRecoveryReady(true);
        setPreparing(false);
        setFormError(null);
      }
    });

    const linkSub = Linking.addEventListener("url", ({ url }) => {
      void (async () => {
        try {
          const established = await establishRecoveryFromUrl(url);
          if (!mounted) return;
          if (established) {
            setRecoveryReady(true);
            setPreparing(false);
            setFormError(null);
          }
        } catch (error) {
          const message =
            error instanceof Error ? error.message : "Please request a new reset link.";
          if (mounted) setFormError(`Reset link invalid: ${message}`);
        }
      })();
    });

    void prepareRecoverySession();
    return () => {
      mounted = false;
      authSub.subscription.unsubscribe();
      linkSub.remove();
    };
  }, [
    hashParams,
    params.access_token,
    params.code,
    params.error,
    params.error_description,
    params.refresh_token,
  ]);

  const meetsMinPasswordLength = newPassword.length >= 6;
  const hasUppercaseLetter = /[A-Z]/.test(newPassword);
  const hasSpecialCharacter = /[^A-Za-z0-9]/.test(newPassword);
  const meetsPasswordRequirements =
    meetsMinPasswordLength && hasUppercaseLetter && hasSpecialCharacter;

  async function handleUpdatePassword() {
    if (preparing) {
      setFormError("Please wait a moment while we verify your reset link.");
      return;
    }
    setFormError(null);

    if (!recoveryReady) {
      setFormError(
        "Open the confirmation link from your email first. After that link opens this screen, enter a new password and confirm it.",
      );
      return;
    }

    if (!newPassword || !confirmPassword) {
      setFormError("Please fill out both password fields.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setFormError("Passwords do not match. Try entering the same password twice.");
      return;
    }
    if (!meetsPasswordRequirements) {
      const missingRequirements: string[] = [];
      if (!meetsMinPasswordLength) missingRequirements.push("At least 6 characters");
      if (!hasUppercaseLetter) missingRequirements.push("At least one uppercase letter");
      if (!hasSpecialCharacter) missingRequirements.push("At least one special character");

      setFormError(`Please include: ${missingRequirements.join(", ")}.`);
      return;
    }

    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      setFormError(
        "The reset session is not active. Open the confirmation email link again, then choose a new password.",
      );
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword.trim() });
    setLoading(false);

    if (error) {
      setFormError(`Could not reset password: ${error.message}`);
      return;
    }

    setFormError(null);
    Alert.alert("Password updated", "You can now sign in with your new password.");
    router.replace("/signin");
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.card}>
        <Text style={styles.title}>Reset Password</Text>
        <Text style={styles.subtitle}>
          {recoveryReady
            ? "Enter your new password to finish resetting your account."
            : "Open the confirmation email and tap the reset link. This screen finishes the password change only after that link opens the app."}
        </Text>

        <Text style={styles.label}>New password</Text>
        <TextInput
          style={styles.input}
          value={newPassword}
          onChangeText={setNewPassword}
          placeholder="••••••••"
          placeholderTextColor="#7A6A5A"
          secureTextEntry
        />

        <Text style={styles.label}>Confirm new password</Text>
        <TextInput
          style={styles.input}
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          placeholder="••••••••"
          placeholderTextColor="#7A6A5A"
          secureTextEntry
        />

        <Text style={styles.requirements}>
          Use at least 6 characters, one uppercase letter, and one special character.
        </Text>
        {!!formError && <Text style={styles.errorText}>{formError}</Text>}

        <Pressable
          onPress={handleUpdatePassword}
          disabled={loading || preparing}
          style={({ pressed }) => [
            styles.button,
            pressed && { opacity: 0.85 },
            (loading || preparing) && { opacity: 0.6 },
          ]}
        >
          <Text style={styles.buttonText}>
            {preparing ? "Preparing..." : loading ? "Updating..." : "Update password"}
          </Text>
        </Pressable>

        <Pressable onPress={() => router.replace("/signin")}>
          <Text style={styles.link}>Back to sign in</Text>
        </Pressable>
      </View>
    </SafeAreaView>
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
    marginTop: 10,
    marginBottom: 16,
  },
  label: {
    color: "#3B2A1A",
    fontWeight: "600",
    marginTop: 8,
    marginBottom: 4,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#D7C3A6",
  },
  requirements: {
    marginTop: 10,
    fontSize: 12,
    color: "#7A6A5A",
  },
  errorText: {
    marginTop: 8,
    fontSize: 12,
    color: "#8B3A3A",
    fontWeight: "600",
  },
  button: {
    backgroundColor: "#6B3F1D",
    borderRadius: 14,
    paddingVertical: 14,
    marginTop: 16,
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
});
