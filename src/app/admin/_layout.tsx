import { isAdminEmail } from "@/lib/admin";
import { supabase } from "@/lib/supabase";
import { Redirect, Tabs, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Button, Text } from "react-native";

type AdminStatus = "loading" | "admin" | "redirect";

export default function AdminTabLayout() {
  const [status, setStatus] = useState<AdminStatus>("loading");
  const [redirectTo, setRedirectTo] = useState<"/welcome" | "/(tabs)">(
    "/welcome"
  );
  const router = useRouter();

  useEffect(() => {
    const evaluateSession = (email?: string | null) => {
      if (!email) {
        setRedirectTo("/welcome");
        setStatus("redirect");
        return;
      }

      if (!isAdminEmail(email)) {
        setRedirectTo("/(tabs)");
        setStatus("redirect");
        return;
      }

      setStatus("admin");
    };

    supabase.auth.getSession().then(({ data }) => {
      evaluateSession(data.session?.user?.email ?? null);
    });

    const { data: sub } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        evaluateSession(session?.user?.email ?? null);
      }
    );

    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  if (status === "redirect") {
    return <Redirect href={redirectTo} />;
  }

  if (status === "loading") {
    return <Text>Loading...</Text>;
  }

  return (
    <Tabs screenOptions={{
      headerRight: () => <Button title="+" onPress={() => router.push('/createItem')} />
    }}>
      <Tabs.Screen name="menu-editor" options={{ title: "Menu Editor" }} />
      <Tabs.Screen name="account" options={{ title: "Account" }} />
    </Tabs>
  );
}
