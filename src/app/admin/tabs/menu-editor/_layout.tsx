import React from "react";
import { Stack } from "expo-router";

export default function MenuEditorLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { flex: 1, backgroundColor: "#FFFFFF" },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="create-item" />
    </Stack>
  );
}
