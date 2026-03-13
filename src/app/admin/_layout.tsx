import { Stack } from "expo-router";
import AdminProvider from "../../context/adminContext";
import { useEffect } from "react";
import { registerForPushNotificationsAsync, savePushToken } from "@/src/utils/notifications";

export default function AdminLayout() {
  useEffect(() => {
    registerForPushNotificationsAsync().then(token => {
      if (token) {
        savePushToken(token);
      }
    })
  }, []);

  return (
    <AdminProvider>
      <Stack>
        <Stack.Screen name="tabs" options={{headerShown: false}}/>
      </Stack>
    </AdminProvider>
  );
}