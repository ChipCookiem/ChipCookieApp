import { isAdminEmail } from "@/lib/admin";
import { supabase } from "@/lib/supabase";
import { Redirect, Stack } from "expo-router";
import { useEffect, useState } from "react";
import { Text } from "react-native";
import AdminProvider from "../../context/adminContext";

type AdminStatus = "loading" | "admin" | "redirect";

export default function AdminLayout() {
  // const [status, setStatus] = useState<AdminStatus>("loading");
  // const [redirectTo, setRedirectTo] = useState<"/welcome" | "/(tabs)/menu">(
  //   "/welcome",
  // );

  // useEffect(() => {
  //   const evaluateSession = (email?: string | null) => {
  //     if (!email) {
  //       setRedirectTo("/welcome");
  //       setStatus("redirect");
  //       return;
  //     }

  //     if (!isAdminEmail(email)) {
  //       setRedirectTo("/(tabs)/menu");
  //       setStatus("redirect");
  //       return;
  //     }

  //     setStatus("admin");
  //   };

  //   supabase.auth.getSession().then(({ data }) => {
  //     evaluateSession(data.session?.user?.email ?? null);
  //   });

  //   const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
  //     evaluateSession(session?.user?.email ?? null);
  //   });

  //   return () => {
  //     sub.subscription.unsubscribe();
  //   };
  // }, []);

  // if (status === "redirect") return <Redirect href={redirectTo} />;
  // if (status === "loading") return <Text>Loading...</Text>;

  return (
    <AdminProvider>
      <Stack>
        <Stack.Screen name="tabs" options={{headerShown: false}}/>
        <Stack.Screen name="edit-item" options={{headerTitle: "Edit Item", headerBackButtonDisplayMode: 'generic'}}/>
        <Stack.Screen name="create-item" options={{headerTitle: "Edit Item", headerBackButtonDisplayMode: 'generic'}}/>
      </Stack>
    </AdminProvider>
  );
}
