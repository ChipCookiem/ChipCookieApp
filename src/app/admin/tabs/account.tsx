import { supabase } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const theme = {
  bg: "#FFFBF7",
  card: "#F3E7D3",
  border: "#D7C3A6",
  primary: "#6B3F1D",
  text: "#3B2A1A",
  textMuted: "#7A6A5A",
  danger: "#8B3A3A",
  white: "#FFFFFF",
};

export default function AdminAccount() {
  const router = useRouter();

  async function handleLogout() {
    // Signs out admin and routes back to the shared account entry screen.
    await supabase.auth.signOut();
    router.replace("/(tabs)/account");
  }

  const menuItems = [
    { label: "Feedback", href: "/admin/tabs/feedback", icon: "chatbubble-ellipses-outline" as const },
    { label: "Reviews", href: "/admin/tabs/reviews", icon: "star-outline" as const },
  ];

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Admin account header and identity context. */}
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Ionicons name="shield-checkmark" size={32} color={theme.primary} />
          </View>
          <Text style={styles.title}>Admin</Text>
          <Text style={styles.subtitle}>Account and moderation</Text>
        </View>

        {/* Admin-only shortcuts for moderation and user feedback workflows. */}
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
    marginBottom: 28,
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
