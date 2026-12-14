import { Stack } from "expo-router";
import React from "react";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { configureNotifications } from "@/lib/notifications";
import { CartProvider } from "../context/CartContext";
import PushPermissionPrompt from "../components/PushPermissionPrompt";

configureNotifications();

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <CartProvider>
        <BottomSheetModalProvider>
          <Stack screenOptions={{ headerShown: false }} />
          <PushPermissionPrompt />
        </BottomSheetModalProvider>
      </CartProvider>
    </GestureHandlerRootView>
  );
}
