import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import React, { useEffect } from "react";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { useCart } from "../../context/CartContext";
import { supabase } from "@/lib/supabase";
import { isExpoGo } from "@/lib/isExpoGo";
import { syncCurrentUserPushToken } from "@/lib/notifications";

const COLORS = {
  WHITE: "#FFFFFF",
  BEIGE: "#F3E7D3",
  BROWN: "#6B3F1D",
  DARK: "#3B2A1A",
};
// TODO(review): these palette tokens are duplicated across many screens.
// Consider a shared theme module for stronger global UI consistency.

export default function TabsLayout() {
  const { totalCount, previousOrdersBadgeCount } = useCart();

  useEffect(() => {
    if (isExpoGo()) return;

    if (Platform.OS === "android") {
      void Notifications.setNotificationChannelAsync("default", {
        name: "default",
        importance: Notifications.AndroidImportance.MAX,
      });
    }

    void syncCurrentUserPushToken();
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) void syncCurrentUserPushToken();
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: COLORS.WHITE,
          borderTopColor: COLORS.BEIGE,
          height: 80,
          paddingTop: 10,
        },
        tabBarActiveTintColor: COLORS.BROWN,
        tabBarInactiveTintColor: COLORS.DARK,
      }}
    >
      <Tabs.Screen
        name="menu"
        options={{
          title: "Menu",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="restaurant" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="order"
        options={{
          title: "Order",
          tabBarBadge:
            totalCount > 0 ? (totalCount > 99 ? "99+" : totalCount) : undefined,
          tabBarBadgeStyle: {
            backgroundColor: "#E53935",
            color: "#FFFFFF",
            fontWeight: "800",
          },
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="bag-handle" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="previous/index"
        options={{
          title: "Previous",
          tabBarBadge:
            previousOrdersBadgeCount > 0
              ? previousOrdersBadgeCount > 99
                ? "99+"
                : previousOrdersBadgeCount
              : undefined,
          tabBarBadgeStyle: {
            backgroundColor: "#E53935",
            color: "#FFFFFF",
            fontWeight: "800",
          },
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="time-outline" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="account"
        options={{
          title: "Account",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="signin"
        options={{
          href: null,
        }}
      />

      <Tabs.Screen
        name="signup"
        options={{
          href: null,
        }}
      />

      <Tabs.Screen
        name="help-center"
        options={{
          href: null,
          headerShown: false,
        }}
      />

      <Tabs.Screen
        name="account-settings"
        options={{
          href: null,
          headerShown: false,
        }}
      />

      <Tabs.Screen
        name="write-review"
        options={{
          href: null,
          headerShown: false,
        }}
      />
    </Tabs>
  );
}
