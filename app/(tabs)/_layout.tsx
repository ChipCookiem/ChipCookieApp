import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";

const COLORS = {
  WHITE: "#FFFFFF",
  BEIGE: "#F3E7D3",
  BROWN: "#6B3F1D",
  DARK: "#3B2A1A",
};

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size, focused }) => {
          let iconName: any;

          if (route.name === "menu") {
            // List / lines menu icon
            iconName = focused ? "list" : "list-outline";
          } else if (route.name === "order") {
            iconName = focused ? "cart" : "cart-outline";
          } else if (route.name === "previous") {
            iconName = focused ? "time" : "time-outline";
          } else if (route.name === "account") {
            iconName = focused ? "person" : "person-outline";
          }

          return <Ionicons name={iconName} size={22} color={color} />;
        },

        // Keep your ChipCookie theme
        tabBarActiveTintColor: COLORS.BROWN,
        tabBarInactiveTintColor: COLORS.DARK,

        tabBarStyle: {
          backgroundColor: COLORS.BEIGE, // ✅ Beige bar stays
          borderTopWidth: 0,
          elevation: 0,
        },

        headerShown: false,
      })}
    >
      <Tabs.Screen name="menu" options={{ title: "Menu" }} />
      <Tabs.Screen name="order" options={{ title: "Order" }} />
      <Tabs.Screen name="previous" options={{ title: "Previous" }} />
      <Tabs.Screen name="account" options={{ title: "Account" }} />
    </Tabs>
  );
}
