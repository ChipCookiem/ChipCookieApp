import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router, Tabs } from "expo-router";
import { Pressable } from "react-native";
import AdminProvider from "../../../context/adminContext";

export default function AdminTabsLayout() {
  return (
    <AdminProvider>
      <Tabs>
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
                onPress={() => router.push("/admin/create-item" as any)}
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
      </Tabs>
    </AdminProvider>
  );
}
