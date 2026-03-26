import { adminEmails } from "@/lib/admin";
import { getSessionSafe } from "../../lib/supabase";
import { isAdminEmail } from "@/lib/admin";
import { router } from "expo-router";
import { useEffect } from "react";

export default function Index() {
  useEffect(() => {
    let mounted = true;

    async function boot() {
      const { data } = await getSessionSafe();
      if (!mounted) return;

      //if there is not auth session return to the welcome screen
      if (!data.session) {
        router.replace("/welcome");
      }

      //if the email is an admin email, open the admin interface.
      const email = data.session?.user.email;
      if (email && isAdminEmail(email)) {
        router.replace("/admin/tabs/orders");

      //if a session exists but the email is not an admin, open the customer interface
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
