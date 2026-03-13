import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import React from "react";
import { useCart } from "../../context/CartContext";
import { useEffect } from "react";
import { registerForPushNotificationsAsync, savePushToken } from "@/src/utils/notifications";

const COLORS = {
  WHITE: "#FFFFFF",
  BEIGE: "#F3E7D3",
  BROWN: "#6B3F1D",
  DARK: "#3B2A1A",
};

export default function TabsLayout() {
  const { totalCount, previousOrdersBadgeCount } = useCart();

  useEffect(() => {
      registerForPushNotificationsAsync().then(token => {
        if (token) {
          savePushToken(token);
        }
      })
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
    </Tabs>
  );
}
