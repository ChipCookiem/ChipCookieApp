import { useRouter } from "expo-router";
import { useEffect } from "react";
import { supabase } from "../lib/supabase";

export default function Index() {
  const router = useRouter();

  useEffect(() => {
    let mounted = true;

    async function boot() {
      const { data } = await supabase.auth.getSession();
      const session = data.session;

      if (!mounted) return;

      if (session) router.replace("/(tabs)/menu");
      else router.replace("/home");
    }

    boot();

    return () => {
      mounted = false;
    };
  }, [router]);

  return null;
}
