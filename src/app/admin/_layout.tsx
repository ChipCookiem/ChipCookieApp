import { Redirect, Slot } from "expo-router";
import { useEffect, useState } from "react";
import { isAdminEmail } from "../../lib/admin";
import { getSessionSafe, supabase } from "../../../lib/supabase";
import { isAdminEmail } from "@/lib/admin";
import { getSessionSafe, supabase } from "@/lib/supabase";

export default function AdminLayout() {
  const [ready, setReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function check() {
      const { data } = await getSessionSafe();
      const session = data.session;

      const email = session?.user?.email ?? "";
      const ok = !!session && isAdminEmail(email);

      if (mounted) {
        setIsAdmin(ok);
        setReady(true);
      }
    }

    check();

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const email = session?.user?.email ?? "";
      setIsAdmin(!!session && isAdminEmail(email));
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  if (!ready) return null;

  if (!isAdmin) return <Redirect href="/signin" />;

  return <Slot />;
}
