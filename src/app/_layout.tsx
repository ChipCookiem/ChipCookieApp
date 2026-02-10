import { Stack } from "expo-router";
import React from "react";

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />

      <Stack.Screen
        name="welcome"
        options={{ title: "Welcome", headerTitle: "" }}
      />
      <Stack.Screen
        name="signin"
        options={{ title: "Sign in", headerBackButtonDisplayMode: "generic" }}
      />
      <Stack.Screen
        name="signup"
        options={{ title: "Sign up", headerBackButtonDisplayMode: "generic" }}
      />
      <Stack.Screen
        name="aboutus"
        options={{ title: "About Us", headerBackButtonDisplayMode: "generic" }}
      />
      <Stack.Screen
        name="reviews"
        options={{ title: "Reviews", headerBackButtonDisplayMode: "generic" }}
      />
      <Stack.Screen
        name="verifyEmail"
        options={{
          title: "Verify Email",
          headerBackButtonDisplayMode: "generic",
        }}
      />
      <Stack.Screen name="admin" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}
