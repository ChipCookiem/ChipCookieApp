import { Tabs } from "expo-router";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: true,
      }}
    >
      <Tabs.Screen
        name="menu"
        options={{
          title: "Menu",
        }}
      />

      <Tabs.Screen
        name="order"
        options={{
          title: "Order",
        }}
      />

      <Tabs.Screen
        name="previous"
        options={{
          title: "Previous",
        }}
      />

      <Tabs.Screen
        name="account"
        options={{
          title: "Account",
        }}
      />
    </Tabs>
  );
}
