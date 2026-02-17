import { isAdminEmail } from "@/lib/admin";
import { supabase } from "@/lib/supabase";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Redirect, Tabs } from "expo-router";
import React, { useEffect, useState } from "react";
import { Text } from "react-native";

type AdminStatus = "loading" | "admin" | "redirect";

export default function AdminTabLayout() {
  const [status, setStatus] = useState<AdminStatus>("loading");
  const [redirectTo, setRedirectTo] = useState<"/welcome" | "/(tabs)/menu">(
    "/welcome",
  );

  useEffect(() => {
    const evaluateSession = (email?: string | null) => {
      if (!email) {
        setRedirectTo("/welcome");
        setStatus("redirect");
        return;
      }

      if (!isAdminEmail(email)) {
        setRedirectTo("/(tabs)/menu");
        setStatus("redirect");
        return;
      }

      setStatus("admin");
    };

    supabase.auth.getSession().then(({ data }) => {
      evaluateSession(data.session?.user?.email ?? null);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      evaluateSession(session?.user?.email ?? null);
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  if (status === "redirect") return <Redirect href={redirectTo} />;
  if (status === "loading") return <Text>Loading...</Text>;

  return (
    <Tabs screenOptions={{ headerShown: false }}>
      <Tabs.Screen
        name="orders"
        options={{
          title: "Orders",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="receipt-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="menu-editor"
        options={{
          title: "Menu Editor",
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons
              name="file-edit-outline"
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: "Account",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="createItem"
        options={{
          title: "Create Item",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="add" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
