import {
  customerNameFromUser,
  metadataForCustomerName,
} from "@/lib/customerProfile";
import { getSessionSafe, supabase } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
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
import Welcome from "../welcome";

const theme = {
  bg: "#FFFBF7",
  card: "#F3E7D3",
  border: "#D7C3A6",
  primary: "#6B3F1D",
  text: "#3B2A1A",
  textMuted: "#7A6A5A",
  danger: "#8B3A3A",
  white: "#FFFFFF",
  success: "#2F7D32",
  inputBg: "#FFFFFF",
};

export default function Account() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [ready, setReady] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [savedName, setSavedName] = useState("");
  const [savingName, setSavingName] = useState(false);
  const [nameMessage, setNameMessage] = useState("");

  useEffect(() => {
    // Keep account page in sync with live auth state.
    let mounted = true;

    function applyUser(user: { email?: string | null; user_metadata?: Record<string, unknown> } | null) {
      const nextName = customerNameFromUser(user);
      setIsAuthenticated(!!user);
      setEmail(user?.email ?? "");
      setSavedName(nextName);
      setName(nextName);
      setReady(true);
    }

    getSessionSafe().then(({ data }) => {
      if (!mounted) return;
      applyUser(data.session?.user ?? null);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      applyUser(session?.user ?? null);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  async function handleLogout() {
    // Ends current session and returns user to account entry page.
    await supabase.auth.signOut();
    router.replace("/(tabs)/account");
  }

  async function handleSaveName() {
    const trimmed = name.trim();
    if (!trimmed) {
      setNameMessage("");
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

    setSavedName(trimmed);
    setName(trimmed);
    setNameMessage("Name saved. It will appear on orders you place.");
  }

  if (!ready) return null;

  if (!isAuthenticated) {
    // Show the welcome/auth entry screen for signed-out users.
    return <Welcome />;
  }

  const menuItems = [
    { label: "Help/Feedback", href: "/(tabs)/help-center", icon: "chatbubble-ellipses-outline" as const },
    { label: "Change email or password", href: "/(tabs)/account-settings", icon: "mail-outline" as const },
  ];

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 16) + 96 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Profile header area for authenticated users. */}
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={32} color={theme.primary} />
          </View>
          <Text style={styles.title}>{savedName || "Account"}</Text>
          <Text style={styles.subtitle}>{email || "Signed in"}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your name</Text>
          <View style={styles.formCard}>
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
              testID="account-name-input"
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
          <Text style={styles.sectionTitle}>Account email</Text>
          <View style={styles.formCard}>
            <Text style={styles.emailValue} testID="account-email">
              {email || "Email unavailable"}
            </Text>
            <Text style={styles.helpText}>
              Change your email or password from the option below. Both changes
              need email confirmation.
            </Text>
          </View>
        </View>

        {/* Settings/help quick navigation list. */}
        <View style={styles.card}>
          {menuItems.map((item) => (
            <Pressable
              key={item.href}
              style={({ pressed }) => [styles.menuRow, pressed && styles.menuRowPressed]}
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
          onPress={handleLogout}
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
    paddingBottom: 48,
  },
  header: {
    alignItems: "center",
    marginBottom: 20,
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
  section: {
    marginBottom: 18,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.primary,
    marginBottom: 10,
    marginLeft: 4,
  },
  formCard: {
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
  emailValue: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.text,
    marginBottom: 8,
  },
  successText: {
    marginTop: 10,
    color: theme.success,
    fontWeight: "600",
    fontSize: 13,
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

  card: {
    backgroundColor: theme.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: theme.border,
    overflow: "hidden",
    marginBottom: 24,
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
});
