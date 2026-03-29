import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import React, { useEffect } from "react";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { useCart } from "../../context/CartContext";
import { supabase } from "@/lib/supabase";
import {
  buildOrderStatusNotificationBody,
  shouldUseRealtimeLocalFallbackNotifications,
  syncCurrentUserPushToken,
} from "@/lib/notifications";

const COLORS = {
  WHITE: "#FFFFFF",
  BEIGE: "#F3E7D3",
  BROWN: "#6B3F1D",
  DARK: "#3B2A1A",
};

export default function TabsLayout() {
  const { totalCount, previousOrdersBadgeCount } = useCart();

  useEffect(() => {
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

  useEffect(() => {
    if (!shouldUseRealtimeLocalFallbackNotifications()) {
      return;
    }

    let channel: ReturnType<typeof supabase.channel> | null = null;

    const removeCurrentChannel = async () => {
      if (!channel) return;
      const toRemove = channel;
      channel = null;
      await supabase.removeChannel(toRemove);
    };

    const subscribeForUser = async (userId: string | null | undefined) => {
      await removeCurrentChannel();
      if (!userId) return;

      channel = supabase
        .channel(`order-status-${userId}`)
        .on(
          "postgres_changes",
          {
            event: "UPDATE",
            schema: "public",
            table: "orders",
            filter: `user_id=eq.${userId}`,
          },
          async (payload: any) => {
            const oldStatus = String(payload.old?.status ?? "").toLowerCase();
            const newStatus = String(payload.new?.status ?? "").toLowerCase();
            if (!newStatus || newStatus === oldStatus) return;

            const orderId = payload.new?.order_number ?? payload.new?.id ?? "";
            const body = buildOrderStatusNotificationBody(newStatus, orderId);

            await Notifications.scheduleNotificationAsync({
              content: {
                title: "ChipCookie",
                body,
                sound: true,
              },
              trigger: null,
            });
          },
        )
        .subscribe();
    };

    void supabase.auth.getSession().then(({ data }) => {
      void subscribeForUser(data.session?.user?.id);
    });

    const { data: authSub } = supabase.auth.onAuthStateChange((_event, session) => {
      void subscribeForUser(session?.user?.id);
    });

    return () => {
      authSub.subscription.unsubscribe();
      void removeCurrentChannel();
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
        name="write-review"
        options={{
          href: null,
          headerShown: false,
        }}
      />
    </Tabs>
  );
}
