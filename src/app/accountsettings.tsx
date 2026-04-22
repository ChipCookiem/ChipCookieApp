import { supabase } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import { router } from "expo-router";
import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from "react-native-safe-area-context";
const theme = {
  bg: "#FFFBF7",
  card: "#F3E7D3",
  border: "#D7C3A6",
  primary: "#6B3F1D",
  primaryDark: "#4A2C14",
  text: "#3B2A1A",
  textMuted: "#7A6A5A",
  danger: "#8B3A3A",
  white: "#FFFFFF",
  success: "#2F7D32",
  inputBg: "#FFFFFF",
};

export default function Account_Settings() {

    
    const [currentemail, setcurrentEmail] = useState("");
    const [newEmail, setnewEmail] = useState("");
    const [password, setPassword] = useState("");
    const [newPassword, setnewPassword] = useState("")
    const [confirmnewPassword, setconfirmnewPassword] = useState("");
    const [showPassword, setShowPassword]=useState(false);
    const [isChangingEmail, setIsChangingEmail] = useState(false);
    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const meetsMinPasswordLength = newPassword.length >= 6;
    const hasUppercaseLetter = /[A-Z]/.test(newPassword);
    const hasSpecialCharacter = /[^A-Za-z0-9]/.test(newPassword);
    const meetsPasswordRequirements =meetsMinPasswordLength && hasUppercaseLetter && hasSpecialCharacter;
    const passwordsMatch = newPassword === confirmnewPassword && confirmnewPassword.length > 0;
    
   
    async function handlenewEmail() {
        setIsChangingEmail(true);
        const configuredRedirect = process.env.EXPO_PUBLIC_EMAIL_REDIRECT_URL?.trim();
        const fallbackRedirect = Linking.createURL("/verifyEmail");
        const emailRedirectTo = configuredRedirect || fallbackRedirect;

        const {error} =await supabase.auth.updateUser({
            email: newEmail.trim(),
        }, {
          emailRedirectTo,
        })

    if (error) {
          Alert.alert("Your email was not updated. Please try again later.", error.message);
          setIsChangingEmail(false);
          return;
        }


         router.replace({pathname: '/verifyEmail', params: {email: newEmail}
        });
        setIsChangingEmail(false);
    }
   
 {/*  Ensuring passwords match and new passwords meet requirements*/}
  async function handlenewPassword() {
    if (!password || !newPassword || !confirmnewPassword) {
      Alert.alert("Missing fields", "Please fill in all password fields.");
      return;
    }
    if (newPassword !== confirmnewPassword) {
      Alert.alert("Passwords don't match", "New and confirm password must match.");
      return;
    }
    if (!meetsPasswordRequirements) {
      Alert.alert(
        "Password requirements",
        "Use at least 6 characters, one uppercase letter, and one special character."
      );
      return;
    }
    setIsChangingPassword(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword.trim() });
    if (error) {
      Alert.alert("Password not updated", error.message);
      setIsChangingPassword(false);
      return;
    }
    Alert.alert("Password changed!");
    setPassword("");
    setnewPassword("");
    setconfirmnewPassword("");
    setIsChangingPassword(false);
  }

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <View style={styles.topBar}>
        <Pressable
          style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.7 }]}
          onPress={() => router.back()}
          hitSlop={12}
        >
          <Ionicons name="arrow-back" size={24} color={theme.primary} />
        </Pressable>
        <Text style={styles.topBarTitle}>Email & password</Text>
        <View style={styles.backBtn} />
      </View>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Account settings</Text>
          <Text style={styles.subtitle}>Update your email or password</Text>
        </View>

        {/* Email section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Change email</Text>
          <View style={styles.card}>
            <Text style={styles.label}>Current email</Text>
            <TextInput
              style={styles.input}
              placeholder="you@example.com"
              placeholderTextColor={theme.textMuted}
              value={currentemail}
              onChangeText={setcurrentEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <Text style={styles.label}>New email</Text>
            <TextInput
              style={styles.input}
              placeholder="new@example.com"
              placeholderTextColor={theme.textMuted}
              value={newEmail}
              onChangeText={setnewEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <Pressable
              style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.9 }]}
              onPress={handlenewEmail}
            >
              <Text style={styles.primaryBtnText}>
                {isChangingEmail ? "Updating…" : "Update email"}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Password section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Change password</Text>
          <View style={styles.card}>
            <Text style={styles.label}>Current password</Text>
            <View style={styles.passwordWrap}>
              <TextInput
                style={styles.inputFlex}
                placeholder="••••••••"
                placeholderTextColor={theme.textMuted}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showCurrentPassword}
              />
              <Pressable
                onPress={() => setShowCurrentPassword((v) => !v)}
                style={styles.eyeBtn}
                hitSlop={10}
              >
                <Ionicons
                  name={showCurrentPassword ? "eye" : "eye-off"}
                  size={20}
                  color={theme.primary}
                />
              </Pressable>
            </View>

            <Text style={styles.label}>New password</Text>
            <View style={styles.passwordWrap}>
              <TextInput
                style={styles.inputFlex}
                placeholder="••••••••"
                placeholderTextColor={theme.textMuted}
                value={newPassword}
                onChangeText={setnewPassword}
                secureTextEntry={!showNewPassword}
              />
              <Pressable
                onPress={() => setShowNewPassword((v) => !v)}
                style={styles.eyeBtn}
                hitSlop={10}
              >
                <Ionicons
                  name={showNewPassword ? "eye" : "eye-off"}
                  size={20}
                  color={theme.primary}
                />
              </Pressable>
            </View>
 {/* Password requirements section */}
            <View style={styles.requirements}>
              <RequirementRow met={meetsMinPasswordLength} text="At least 6 characters" />
              <RequirementRow met={hasUppercaseLetter} text="One uppercase letter" />
              <RequirementRow met={hasSpecialCharacter} text="One special character" />
            </View>

            <Text style={styles.label}>Confirm new password</Text>
            <View style={styles.passwordWrap}>
              <TextInput
                style={styles.inputFlex}
                placeholder="••••••••"
                placeholderTextColor={theme.textMuted}
                value={confirmnewPassword}
                onChangeText={setconfirmnewPassword}
                secureTextEntry={!showConfirmPassword}
              />
              <Pressable
                onPress={() => setShowConfirmPassword((v) => !v)}
                style={styles.eyeBtn}
                hitSlop={10}
              >
                <Ionicons
                  name={showConfirmPassword ? "eye" : "eye-off"}
                  size={20}
                  color={theme.primary}
                />
              </Pressable>
            </View>
            <RequirementRow met={passwordsMatch} text="Passwords match" />

            <Pressable
              style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.9 }]}
              onPress={handlenewPassword}
            >
              <Text style={styles.primaryBtnText}>
                {isChangingPassword ? "Updating…" : "Update password"}
              </Text>
            </Pressable>
          </View>
        </View>

        <Text style={styles.footer}>Fresh cookies. Fast pickup. ChipCookie.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function RequirementRow({ met, text }: { met: boolean; text: string }) {
  return (
    <View style={styles.reqRow}>
      <Ionicons
        name={met ? "checkmark-circle" : "ellipse-outline"}
        size={16}
        color={met ? theme.success : theme.textMuted}
      />
      <Text style={[styles.reqText, met && styles.reqTextMet]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.bg },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
    backgroundColor: theme.bg,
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
    color: theme.text,
  },
  scrollContent: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 48 },
  header: { marginBottom: 24 },
  title: { fontSize: 24, fontWeight: "800", color: theme.text },
  subtitle: { fontSize: 14, color: theme.textMuted, marginTop: 4 },
  section: { marginBottom: 28 },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.primary,
    marginBottom: 10,
    marginLeft: 4,
  },
  card: {
    backgroundColor: theme.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 18,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: theme.text,
    marginTop: 12,
    marginBottom: 6,
  },
  input: {
    backgroundColor: theme.inputBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: theme.text,
  },
  passwordWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.inputBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.border,
  },
  inputFlex: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: theme.text,
  },
  eyeBtn: { padding: 12 },
  requirements: { marginTop: 8 },
  reqRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 6 },
  reqText: { fontSize: 13, color: theme.textMuted, fontWeight: "500" },
  reqTextMet: { color: theme.success },
  primaryBtn: {
    backgroundColor: theme.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 20,
  },
  primaryBtnText: { color: theme.white, fontSize: 16, fontWeight: "700" },
  footer: {
    textAlign: "center",
    fontSize: 13,
    color: theme.textMuted,
    marginTop: 8,
  },
});
