import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router, Tabs } from "expo-router";
import { Pressable } from "react-native";

const COLORS = {
  WHITE: "#FFFFFF",
  BEIGE: "#F3E7D3",
  BROWN: "#6B3F1D",
  DARK: "#3B2A1A",
};

export default function AdminTabsLayout() {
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
            headerRight: () => (
              <Pressable
                onPress={() =>
                  router.push("/admin/tabs/menu-editor/create-item" as any)
                }
                style={{ padding: 10 }}
              >
                <MaterialCommunityIcons name="plus" size={24} />
              </Pressable>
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
