import { isAdminEmail, userIsDatabaseAdmin } from "@/lib/admin";
import { getSessionSafe } from "@/lib/supabase";
import { router } from "expo-router";
import { useEffect } from "react";

export default function Index() {
  useEffect(() => {
    let mounted = true;

    async function boot() {
      const { data } = await getSessionSafe();
      if (!mounted) return;

      if (!data.session) {
        router.replace("/(tabs)/menu");
        return;
      }

      const email = data.session?.user.email;
      const dbAdmin = await userIsDatabaseAdmin(data.session?.user.id);
      if (email && isAdminEmail(email) && dbAdmin) {
        router.replace("/admin/tabs/orders");
      } else if (data.session) {
        router.replace("/(tabs)/menu");
      }
    }

    boot();

    return () => {
      mounted = false;
    };
  }, []);

  return null;
}
