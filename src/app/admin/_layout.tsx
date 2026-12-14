import { isAdminEmail, userIsDatabaseAdmin } from "@/lib/admin";
import { syncCurrentUserPushToken } from "@/lib/notifications";
import { getSessionSafe } from "@/lib/supabase";
import AdminProvider from "@/src/context/adminContext";
import { Redirect, Stack } from "expo-router";
import { useEffect, useState } from "react";

export default function AdminLayout() {
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    let mounted = true;

    async function verify() {
      const { data } = await getSessionSafe();
      const user = data.session?.user;
      const emailOk = isAdminEmail(user?.email);
      const dbOk = await userIsDatabaseAdmin(user?.id);
      const ok = !!user && emailOk && dbOk;
      if (ok) void syncCurrentUserPushToken();
      if (mounted) setAllowed(ok);
    }

    void verify();
    return () => {
      mounted = false;
    };
  }, []);

  if (allowed === null) return null;
  if (!allowed) return <Redirect href="/(tabs)/menu" />;

  return (
    <AdminProvider>
      <Stack>
        <Stack.Screen name="tabs" options={{ headerShown: false }} />
      </Stack>
    </AdminProvider>
  );
}
