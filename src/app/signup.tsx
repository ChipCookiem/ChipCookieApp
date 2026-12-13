import { supabase } from "@/lib/supabase";
import * as Linking from "expo-linking";
import { router } from "expo-router";
import React, { useState } from "react";
import { Ionicons } from "@expo/vector-icons";

import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
} from "react-native";

export default function Signup() {
  // Registration form fields and password visibility state.
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const meetsMinPasswordLength = password.length >= 6;
  const hasUppercaseLetter = /[A-Z]/.test(password);
  const hasSpecialCharacter = /[^A-Za-z0-9]/.test(password);
  // Live password policy checks drive inline requirement indicators.
  const meetsPasswordRequirements =
    meetsMinPasswordLength && hasUppercaseLetter && hasSpecialCharacter;

  async function handleSignUp() {
    // Validate required fields first to avoid unnecessary auth requests.
    if (!firstName.trim() || !lastName.trim() || !email.trim() || !password) {
      Alert.alert("Missing info", "Please fill out all fields.");
      return;
    }

    if (!meetsPasswordRequirements) {
      Alert.alert(
        "Password requirements not met",
        "Use at least 6 characters, one uppercase letter, and one special character.",
      );
      return;
    }

    setLoading(true);
    const configuredRedirect = process.env.EXPO_PUBLIC_EMAIL_REDIRECT_URL?.trim();
    const fallbackRedirect =
      Platform.OS === "web"
        ? Linking.createURL("/verifyEmail")
        : __DEV__
          ? "http://localhost:8081/verifyEmail"
          : "chipcookie://verifyEmail";
    const emailRedirectTo = configuredRedirect || fallbackRedirect;

    try {
      const { data, error } = await Promise.race([
        supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { first_name: firstName.trim(), last_name: lastName.trim() },
            emailRedirectTo,
          },
        }),
        new Promise<never>((_, reject) =>
          setTimeout(
            () =>
              reject(
                new Error(
                  "Sign up timed out. Check Wi‑Fi and that the app can reach Supabase.",
                ),
              ),
            15000,
          ),
        ),
      ]);

      if (error) {
        Alert.alert("Sign up failed", error.message);
        return;
      }

      // Supabase returns a user with no identities when the email is already registered.
      if (data.user && (data.user.identities?.length ?? 0) === 0) {
        Alert.alert(
          "Account already exists",
          "That email is already registered. Sign in instead.",
        );
        return;
      }

      if (!data.session) {
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
      }

      router.replace("/(tabs)/menu");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not create the account.";
      Alert.alert("Sign up failed", message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
      <View style={styles.card}>
        {/* Account profile fields + auth credentials for signup. */}
        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>Join ChipCookie to start ordering</Text>

        <Text style={styles.label}>First Name</Text>
        <TextInput
          style={styles.input}
          value={firstName}
          onChangeText={setFirstName}
          placeholder="First name"
          placeholderTextColor="#666"
          autoCapitalize='words'
        />

        <Text style={styles.label}>Last Name</Text>
        <TextInput
          style={styles.input}
          value={lastName}
          onChangeText={setLastName}
          placeholder="Last name"
          placeholderTextColor="#666"
          autoCapitalize='words'
        />

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          placeholderTextColor="#666"
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Text style={styles.label}>Password</Text>
        <View style={styles.passwordRow}>
        <TextInput
          style={styles.passwordInput}
          value={password}
          onChangeText={setPassword}
          placeholder="••••••••"
          placeholderTextColor="#666"
          secureTextEntry={!showPassword}
        />
        <Pressable
          onPress={() => setShowPassword((v) => !v)}
          style={styles.eyeButton}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={showPassword ? "Hide password" : "Show password"}

          >
            <Ionicons
            name={showPassword ? "eye" : "eye-off"}
            size={20}
            color="#6B3F1D"
            />
          </Pressable>


        </View>
        <View style={styles.requirementRow}>
          <Ionicons
            testID="meets-min-password-length-checkmark"
            name={meetsMinPasswordLength ? "checkmark-circle" : "ellipse-outline"}
            size={16}
            color={meetsMinPasswordLength ? "#2F855A" : "#7A6A5A"}
          />
          <Text
            style={[
              styles.requirementText,
              meetsMinPasswordLength && styles.requirementTextMet,
            ]}
          >
            At least 6 characters
          </Text>
        </View>
        <View style={styles.requirementRow}>
          <Ionicons
            testID="has-uppercase-letter-checkmark"
            name={hasUppercaseLetter ? "checkmark-circle" : "ellipse-outline"}
            size={16}
            color={hasUppercaseLetter ? "#2F855A" : "#7A6A5A"}
          />
          <Text
            style={[
              styles.requirementText,
              hasUppercaseLetter && styles.requirementTextMet,
            ]}
          >
            At least one uppercase letter
          </Text>
        </View>
        <View style={styles.requirementRow}>
          <Ionicons
            testID="has-special-character-checkmark"
            name={hasSpecialCharacter ? "checkmark-circle" : "ellipse-outline"}
            size={16}
            color={hasSpecialCharacter ? "#2F855A" : "#7A6A5A"}
          />
          <Text
            style={[
              styles.requirementText,
              hasSpecialCharacter && styles.requirementTextMet,
            ]}
          >
            At least one special character
          </Text>
        </View>

        {/* Submit signup form to Supabase auth. */}
        <Pressable
          onPress={handleSignUp}
          disabled={loading}
          style={({ pressed }) => [
            styles.button,
            pressed && { opacity: 0.85 },
            loading && { opacity: 0.6 },
          ]}
        >
          <Text style={styles.buttonText}>
            {loading ? "Creating..." : "Sign Up"}
          </Text>
        </Pressable>

        {/* Return path to signin for existing users. */}
        <Pressable onPress={() => router.push("/(tabs)/signin")} style={{ marginTop: 14 }}>
          <Text style={styles.backText}>← Back</Text>
        </Pressable>
      </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  scrollContent: {
    flexGrow: 1,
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
    backgroundColor: "#6B3F1D",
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

  backText: {
    textAlign: "center",
    marginTop: 14,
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
    padding: 12,
    paddingVertical: 0,
  },
  
  eyeButton: {
    paddingHorizontal: 12,
    height: "100%",
    justifyContent: "center",
  },
  requirementRow: {
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  requirementText: {
    fontSize: 12,
    color: "#7A6A5A",
    fontWeight: "600",
  },
  requirementTextMet: {
    color: "#2F855A",
  },
});
