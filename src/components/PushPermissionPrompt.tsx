import { isExpoGo } from "@/lib/isExpoGo";
import { registerForPushNotificationsAsync } from "@/lib/notifications";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

const STORAGE_KEY = "chipcookie_asked_push";

export default function PushPermissionPrompt() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function maybePrompt() {
      try {
        if (isExpoGo()) return;
        const alreadyAsked = await AsyncStorage.getItem(STORAGE_KEY);
        if (alreadyAsked) return;
        const Notifications = require("expo-notifications") as typeof import("expo-notifications");
        const existing = await Notifications.getPermissionsAsync();
        if (existing.status === "granted") {
          await AsyncStorage.setItem(STORAGE_KEY, "granted");
          return;
        }
        if (mounted) setVisible(true);
      } catch {
        // Ignore storage/permission errors on first launch.
      }
    }

    void maybePrompt();
    return () => {
      mounted = false;
    };
  }, []);

  async function finish(enable: boolean) {
    setVisible(false);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, enable ? "yes" : "later");
      if (enable) {
        await registerForPushNotificationsAsync();
      }
    } catch {
      // no-op
    }
  }

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>Stay updated</Text>
          <Text style={styles.body}>
            Turn on push notifications so you know when your order is accepted,
            being made, ready for pickup, or canceled.
          </Text>
          <Pressable style={styles.primary} onPress={() => void finish(true)}>
            <Text style={styles.primaryText}>Turn on notifications</Text>
          </Pressable>
          <Pressable style={styles.secondary} onPress={() => void finish(false)}>
            <Text style={styles.secondaryText}>Not now</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(23,17,10,0.45)",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  card: {
    backgroundColor: "#F3E7D3",
    borderRadius: 20,
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "900",
    color: "#3B2A1A",
    textAlign: "center",
  },
  body: {
    marginTop: 10,
    fontSize: 15,
    lineHeight: 21,
    fontWeight: "600",
    color: "rgba(59,42,26,0.86)",
    textAlign: "center",
  },
  primary: {
    marginTop: 18,
    backgroundColor: "#6B3F1D",
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: "center",
  },
  primaryText: {
    color: "#fff",
    fontWeight: "900",
    fontSize: 16,
  },
  secondary: {
    marginTop: 10,
    alignItems: "center",
    paddingVertical: 8,
  },
  secondaryText: {
    color: "#6B3F1D",
    fontWeight: "800",
    fontSize: 15,
  },
});
