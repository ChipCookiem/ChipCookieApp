import {
  customerNameFromUser,
  emailsMatch,
  getEmailChangeRedirectUrl,
  getPasswordResetRedirectUrl,
  isValidEmail,
  metadataForCustomerName,
} from "@/lib/customerProfile";
import { getSessionSafe, supabase } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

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
  const insets = useSafeAreaInsets();
  const [accountEmail, setAccountEmail] = useState("");
  const [name, setName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [confirmNewEmail, setConfirmNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [savingName, setSavingName] = useState(false);
  const [isChangingEmail, setIsChangingEmail] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [nameMessage, setNameMessage] = useState("");
  const [emailMessage, setEmailMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");

  const meetsMinPasswordLength = newPassword.length >= 6;
  const hasUppercaseLetter = /[A-Z]/.test(newPassword);
  const hasSpecialCharacter = /[^A-Za-z0-9]/.test(newPassword);
  const meetsPasswordRequirements =
    meetsMinPasswordLength && hasUppercaseLetter && hasSpecialCharacter;
  const passwordsMatch =
    newPassword === confirmNewPassword && confirmNewPassword.length > 0;

  useEffect(() => {
    let mounted = true;

    getSessionSafe().then(({ data }) => {
      if (!mounted) return;
      const user = data.session?.user;
      setAccountEmail(user?.email ?? "");
      setName(customerNameFromUser(user));
    });

    return () => {
      mounted = false;
    };
  }, []);

  async function handleSaveName() {
    const trimmed = name.trim();
    if (!trimmed) {
      Alert.alert("Name required", "Enter the name you want shown on your orders.");
      return;
    }

    setSavingName(true);
    setNameMessage("");
    const { error } = await supabase.auth.updateUser({
      data: metadataForCustomerName(trimmed),
    });
    setSavingName(false);

    if (error) {
      Alert.alert("Name not saved", error.message);
      return;
    }

    setName(trimmed);
    setNameMessage("Name saved. It will appear on orders you place.");
  }

  async function handleNewEmail() {
    const trimmedNewEmail = newEmail.trim();
    const trimmedConfirmEmail = confirmNewEmail.trim();

    if (!trimmedNewEmail || !trimmedConfirmEmail) {
      Alert.alert("Missing fields", "Enter the new email and confirm it.");
      return;
    }
    if (!isValidEmail(trimmedNewEmail)) {
      Alert.alert("Invalid email", "Enter a valid new email address.");
      return;
    }
    if (!emailsMatch(trimmedNewEmail, trimmedConfirmEmail)) {
      Alert.alert("Emails don't match", "New email and confirm email must match.");
      return;
    }
    if (accountEmail && emailsMatch(trimmedNewEmail, accountEmail)) {
      Alert.alert("Same email", "Enter a different email from the one on this account.");
      return;
    }

    setIsChangingEmail(true);
    setEmailMessage("");

    const { error } = await supabase.auth.updateUser(
      { email: trimmedNewEmail },
      { emailRedirectTo: getEmailChangeRedirectUrl() },
    );

    setIsChangingEmail(false);

    if (error) {
      Alert.alert("Your email was not updated. Please try again later.", error.message);
      return;
    }

    const current = accountEmail || "your current email";
    const message =
      `Check ${trimmedNewEmail} and confirm the change from that email. ` +
      `Your account email stays ${current} until confirmation succeeds. ` +
      `If secure email change is enabled, ${current} will also get a confirmation message.`;
    setEmailMessage(message);
    Alert.alert("Confirm your new email", message);
  }

  async function handleNewPassword() {
    if (!newPassword || !confirmNewPassword) {
      Alert.alert("Missing fields", "Please fill in all password fields.");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      Alert.alert("Passwords don't match", "New and confirm password must match.");
      return;
    }
    if (!meetsPasswordRequirements) {
      Alert.alert(
        "Password requirements",
        "Use at least 6 characters, one uppercase letter, and one special character.",
      );
      return;
    }
    if (!accountEmail) {
      Alert.alert(
        "Email unavailable",
        "Could not find the signed-in email. Sign in again, then retry.",
      );
      return;
    }

    setIsChangingPassword(true);
    setPasswordMessage("");

    const { error } = await supabase.auth.resetPasswordForEmail(accountEmail, {
      redirectTo: getPasswordResetRedirectUrl(),
    });

    setIsChangingPassword(false);

    if (error) {
      Alert.alert("Password not updated", error.message);
      return;
    }

    const message =
      `Check ${accountEmail} and open the confirmation link. ` +
      "Your current password stays the same until you finish that email step and set the new password.";
    setPasswordMessage(message);
    setNewPassword("");
    setConfirmNewPassword("");
    Alert.alert("Confirm the password change", message);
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
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 16) + 96 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Account settings</Text>
          <Text style={styles.subtitle}>
            Update your name, or confirm an email or password change
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your name</Text>
          <View style={styles.card}>
            <Text style={styles.helpText}>
              This name is shown on orders you place.
            </Text>
            <Text style={styles.label}>Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Your name"
              placeholderTextColor={theme.textMuted}
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
              testID="settings-name-input"
            />
            {!!nameMessage && <Text style={styles.successText}>{nameMessage}</Text>}
            <Pressable
              style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.9 }]}
              onPress={() => void handleSaveName()}
              disabled={savingName}
            >
              <Text style={styles.primaryBtnText}>
                {savingName ? "Saving…" : "Save name"}
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Change email</Text>
          <View style={styles.card}>
            <Text style={styles.label}>Current email</Text>
            <Text style={styles.currentEmail} testID="settings-current-email">
              {accountEmail || "Loading email…"}
            </Text>
            <Text style={styles.label}>New email</Text>
            <TextInput
              style={styles.input}
              placeholder="new@example.com"
              placeholderTextColor={theme.textMuted}
              value={newEmail}
              onChangeText={setNewEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <Text style={styles.label}>Confirm new email</Text>
            <TextInput
              style={styles.input}
              placeholder="Confirm new email"
              placeholderTextColor={theme.textMuted}
              value={confirmNewEmail}
              onChangeText={setConfirmNewEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <Text style={styles.helpText}>
              We will send a confirmation to the new email. The account email
              does not change until you confirm. If secure email change is on,
              your current inbox also gets a confirmation.
            </Text>
            {!!emailMessage && <Text style={styles.successText}>{emailMessage}</Text>}
            <Pressable
              style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.9 }]}
              onPress={() => void handleNewEmail()}
              disabled={isChangingEmail}
            >
              <Text style={styles.primaryBtnText}>
                {isChangingEmail ? "Sending…" : "Update email"}
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Change password</Text>
          <View style={styles.card}>
            <Text style={styles.helpText}>
              Re-enter the new password so a typo is caught. We then email a
              confirmation to {accountEmail || "your account email"}. The
              password changes only after you open that email and finish the
              reset.
            </Text>
            <Text style={styles.label}>New password</Text>
            <View style={styles.passwordWrap}>
              <TextInput
                style={styles.inputFlex}
                placeholder="••••••••"
                placeholderTextColor={theme.textMuted}
                value={newPassword}
                onChangeText={setNewPassword}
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
                value={confirmNewPassword}
                onChangeText={setConfirmNewPassword}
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
            {!!passwordMessage && (
              <Text style={styles.successText}>{passwordMessage}</Text>
            )}

            <Pressable
              style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.9 }]}
              onPress={() => void handleNewPassword()}
              disabled={isChangingPassword}
            >
              <Text style={styles.primaryBtnText}>
                {isChangingPassword ? "Sending…" : "Update password"}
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
  helpText: {
    fontSize: 13,
    color: theme.textMuted,
    lineHeight: 18,
    marginTop: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: theme.text,
    marginTop: 12,
    marginBottom: 6,
  },
  currentEmail: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.text,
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
  successText: {
    marginTop: 10,
    color: theme.success,
    fontWeight: "600",
    fontSize: 13,
    lineHeight: 18,
  },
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
