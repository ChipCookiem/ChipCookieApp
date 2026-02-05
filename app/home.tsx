import { Tabs } from "expo-router";
import React from "react";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        tabBarActiveTintColor: "#111",
        tabBarInactiveTintColor: "#666",
        tabBarStyle: {
          backgroundColor: "#FFFFFF",
          borderTopColor: "#D0D0D0",
        },
      }}
    >
      <Tabs.Screen
        name="menu"
        options={{
          title: "Menu",
          tabBarLabel: "Menu",
        }}
      />
      <Tabs.Screen
        name="order"
        options={{
          title: "Order",
          tabBarLabel: "Order",
        }}
      />
      <Tabs.Screen
        name="previous"
        options={{
          title: "Previous Orders",
          tabBarLabel: "Previous",
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: "Account",
          tabBarLabel: "Account",
        }}
      />
    </Tabs>
  );
}
