import { Redirect, Slot } from "expo-router";
import { useEffect, useState } from "react";
import { isAdminEmail } from "@/lib/admin";
import { getSessionSafe, supabase } from "@/lib/supabase";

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