import { Stack } from "expo-router";
import AdminProvider from "../../context/adminContext";

export default function AdminLayout() {
  return (
    <AdminProvider>
      <Stack>
        <Stack.Screen name="tabs" options={{headerShown: false}}/>
        <Stack.Screen name="create-item" options={{headerTitle: "Create Item", headerBackButtonDisplayMode: 'generic'}}/>
      </Stack>
    </AdminProvider>
  );
}
