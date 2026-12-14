import { showLocalOrderNotification, syncCurrentUserPushToken } from "@/lib/notifications";
import { supabase } from "@/lib/supabase";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { useEffect } from "react";

const COLORS = {
  WHITE: "#FFFFFF",
  BEIGE: "#F3E7D3",
  BROWN: "#6B3F1D",
  DARK: "#3B2A1A",
};

export default function AdminTabsLayout() {
  useEffect(() => {
    let mounted = true;
    const seen = new Set<number>();
    let ready = false;

    void syncCurrentUserPushToken();

    async function checkForNewOrders() {
      const { data, error } = await supabase
        .from("orders")
        .select("id, order_number")
        .order("created_at", { ascending: false })
        .limit(15);
      if (!mounted || error || !data) return;

      if (!ready) {
        for (const row of data) seen.add(row.id);
        ready = true;
        return;
      }

      for (const row of [...data].reverse()) {
        if (seen.has(row.id)) continue;
        seen.add(row.id);
        const label = row.order_number ?? row.id;
        void showLocalOrderNotification(
          "New ChipCookie order",
          `Order #${label} just came in.`,
        );
      }
    }

    void checkForNewOrders();
    const timer = setInterval(() => {
      void checkForNewOrders();
    }, 15000);

    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, []);

  return (
      <Tabs
        screenOptions={{
          tabBarStyle: {
            backgroundColor: COLORS.WHITE,
            borderTopColor: COLORS.BEIGE,
            height: 80,
            paddingTop: 10,
          },
          tabBarActiveTintColor: COLORS.BROWN,
          tabBarInactiveTintColor: COLORS.DARK,
          tabBarLabelStyle: {
            fontWeight: "600",
          },
        }}
      >
        <Tabs.Screen
          name="orders"
          options={{
            title: "Orders",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="receipt-outline" size={size} color={color} />
            ),
          }}
        />

        <Tabs.Screen
          name="menu-editor"
          options={{
            headerShown: false,
            title: "Menu Editor",
            tabBarIcon: ({ color, size }) => (
              <MaterialCommunityIcons
                name="file-edit-outline"
                size={size}
                color={color}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="schedule"
          options={{
            title: "Schedule",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="calendar-outline" size={size} color={color} />
            ),
          }}
        />

        <Tabs.Screen
          name="account"
          options={{
            title: "Account",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="person-outline" size={size} color={color} />
            ),
          }}
        />

        <Tabs.Screen
          name="feedback"
          options={{
            href: null,
            headerShown: false,
          }}
        />

        <Tabs.Screen
          name="reviews"
          options={{
            href: null,
            headerShown: false,
          }}
        />
      </Tabs>
  );
}
