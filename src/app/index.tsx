<<<<<<< HEAD
import { adminEmails, isAdminEmail } from "@/lib/admin";
import { getSessionSafe } from "@/lib/supabase";
=======
import { adminEmails } from "@/lib/admin";
import { getSessionSafe } from "../../lib/supabase";
import { isAdminEmail } from "@/lib/admin";
>>>>>>> 6779fe69986082490da37f437d22acbbe143ede1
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
      if (email && isAdminEmail(email)) {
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
