import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Landing Screen */}
      <Stack.Screen name="index" />

      {/* Auth Screens */}
      <Stack.Screen
        name="signin"
        options={{
          headerShown: true,
          title: "Sign In",
          headerBackTitle: "Back",
        }}
      />

      <Stack.Screen
        name="signup"
        options={{
          headerShown: true,
          title: "Sign Up",
          headerBackTitle: "Back",
        }}
      />

      {/* Main App (Tabs) */}
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}
