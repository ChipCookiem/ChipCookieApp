import { adminEmails } from "@/lib/admin";
import { getSessionSafe } from "../../lib/supabase";
import { router } from "expo-router";
import { useEffect } from "react";

export default function Index() {
  useEffect(() => {
    let mounted = true;

    async function boot() {
      const { data } = await getSessionSafe();
      if (!mounted) return;

      if (!data.session) {
        router.replace("/welcome");
      }

      const email = data.session?.user.email; 
      if (email && adminEmails.includes(email)) {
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
