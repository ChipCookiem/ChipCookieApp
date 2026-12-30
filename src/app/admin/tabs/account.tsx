import { requestPasswordResetEmail } from "@/lib/passwordReset";
import { getSessionSafe, supabase } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const theme = {
  bg: "#FFFBF7",
  card: "#F3E7D3",
  border: "#D7C3A6",
  primary: "#6B3F1D",
  text: "#3B2A1A",
  textMuted: "#7A6A5A",
  danger: "#8B3A3A",
  success: "#2F7D32",
  white: "#FFFFFF",
};

export default function AdminAccount() {
  const router = useRouter();
  const [email, setEmail] = useState<string | null>(null);
  const [loadingAccount, setLoadingAccount] = useState(true);
  const [sendingReset, setSendingReset] = useState(false);
  const [resetStatus, setResetStatus] = useState<"idle" | "sent" | "error">(
    "idle",
  );
  const [resetMessage, setResetMessage] = useState("");

  useEffect(() => {
    let mounted = true;

    async function loadAccount() {
      const { data } = await getSessionSafe();
      if (!mounted) return;
      setEmail(data.session?.user?.email ?? null);
      setLoadingAccount(false);
    }

    void loadAccount();

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setEmail(session?.user?.email ?? null);
      setLoadingAccount(false);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/(tabs)/account");
  }

  async function handleChangePassword() {
    const signedInEmail = email?.trim() ?? "";
    if (!signedInEmail) {
      setResetStatus("error");
      setResetMessage(
        "Could not find the signed-in admin email. Sign in again, then retry.",
      );
      return;
    }

    setSendingReset(true);
    setResetStatus("idle");
    setResetMessage("");

    const { error } = await requestPasswordResetEmail(signedInEmail);
    setSendingReset(false);

    if (error) {
      setResetStatus("error");
      setResetMessage(
        error.message ||
          "Could not send the confirmation email. Please try again.",
      );
      return;
    }

    setResetStatus("sent");
    setResetMessage(
      `Check ${signedInEmail} for a confirmation email. Open the link in that message, then enter a new password and confirm it. The password is not changed until you finish that step.`,
    );
  }

  const menuItems = [
    {
      label: "Feedback",
      href: "/admin/tabs/feedback",
      icon: "chatbubble-ellipses-outline" as const,
    },
    { label: "Reviews", href: "/admin/tabs/reviews", icon: "star-outline" as const },
  ];

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Ionicons name="shield-checkmark" size={32} color={theme.primary} />
          </View>
          <Text style={styles.title}>Admin</Text>
          <Text style={styles.subtitle}>Account information and security</Text>
        </View>

        <Text style={styles.sectionTitle}>Account information</Text>
        <View style={styles.card}>
          <View style={styles.infoBlock}>
            <Text style={styles.infoLabel}>Email</Text>
            <Text style={styles.infoValue} testID="admin-account-email">
              {loadingAccount
                ? "Loading email…"
                : email || "No email on this session"}
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Change password</Text>
        <View style={[styles.card, styles.passwordCard]}>
          <Text style={styles.passwordHelp}>
            Changing your password sends a confirmation email to the address
            above. Open that email and finish the change from the link. This
            screen does not update the password by itself.
          </Text>
          <Pressable
            style={({ pressed }) => [
              styles.primaryBtn,
              pressed && { opacity: 0.9 },
              (sendingReset || loadingAccount) && { opacity: 0.6 },
            ]}
            onPress={() => void handleChangePassword()}
            disabled={sendingReset || loadingAccount}
            accessibilityRole="button"
            accessibilityLabel="Change password"
          >
            <Text style={styles.primaryBtnText}>
              {sendingReset ? "Sending confirmation…" : "Change password"}
            </Text>
          </Pressable>
          {resetStatus === "sent" ? (
            <Text style={styles.successText} testID="admin-password-reset-success">
              {resetMessage}
            </Text>
          ) : null}
          {resetStatus === "error" ? (
            <Text style={styles.errorText} testID="admin-password-reset-error">
              {resetMessage}
            </Text>
          ) : null}
        </View>

        <Text style={styles.sectionTitle}>Moderation</Text>
        <View style={styles.card}>
          {menuItems.map((item) => (
            <Pressable
              key={item.href}
              style={({ pressed }) => [
                styles.menuRow,
                pressed && styles.menuRowPressed,
              ]}
              onPress={() => router.push(item.href as any)}
            >
              <Ionicons name={item.icon} size={22} color={theme.primary} />
              <Text style={styles.menuLabel}>{item.label}</Text>
              <Ionicons name="chevron-forward" size={20} color={theme.textMuted} />
            </Pressable>
          ))}
        </View>

        <Pressable
          style={({ pressed }) => [styles.logoutBtn, pressed && { opacity: 0.9 }]}
          onPress={() => void handleLogout()}
        >
          <Ionicons name="log-out-outline" size={20} color={theme.white} />
          <Text style={styles.logoutText}>Log out</Text>
        </Pressable>

        <Text style={styles.footer}>Fresh cookies. Fast pickup. ChipCookie.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.bg,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 120,
  },
  header: {
    alignItems: "center",
    marginBottom: 24,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: theme.card,
    borderWidth: 2,
    borderColor: theme.border,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: theme.text,
  },
  subtitle: {
    fontSize: 14,
    color: theme.textMuted,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.primary,
    marginBottom: 10,
    marginLeft: 4,
  },
  card: {
    backgroundColor: theme.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: theme.border,
    overflow: "hidden",
    marginBottom: 24,
  },
  infoBlock: {
    paddingVertical: 16,
    paddingHorizontal: 18,
  },
  infoLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: theme.textMuted,
    marginBottom: 6,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.text,
  },
  passwordCard: {
    padding: 18,
  },
  passwordHelp: {
    fontSize: 14,
    lineHeight: 20,
    color: theme.text,
    fontWeight: "500",
  },
  primaryBtn: {
    backgroundColor: theme.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 16,
  },
  primaryBtnText: {
    color: theme.white,
    fontSize: 16,
    fontWeight: "700",
  },
  successText: {
    marginTop: 12,
    fontSize: 14,
    lineHeight: 20,
    color: theme.success,
    fontWeight: "600",
  },
  errorText: {
    marginTop: 12,
    fontSize: 14,
    lineHeight: 20,
    color: theme.danger,
    fontWeight: "600",
  },
  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 18,
    gap: 14,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  menuRowPressed: {
    opacity: 0.85,
  },
  menuLabel: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    color: theme.text,
  },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: theme.danger,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 24,
  },
  logoutText: {
    color: theme.white,
    fontSize: 16,
    fontWeight: "700",
  },
  footer: {
    marginTop: 28,
    textAlign: "center",
    fontSize: 13,
    color: theme.textMuted,
  },
});
