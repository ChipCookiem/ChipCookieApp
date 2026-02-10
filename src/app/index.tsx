import { supabase } from "@/lib/supabase";
import { router } from "expo-router";
import { useEffect } from "react";

export default function Index() {
  useEffect(() => {
    let mounted = true;

    async function boot() {
      const { data } = await supabase.auth.getSession();
      if (!mounted) return;

      if (data.session) router.replace("/(tabs)/menu");
      else router.replace("/welcome");
    }

    boot();

    return () => {
      mounted = false;
    };
  }, []);

  return null;
}
