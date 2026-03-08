import { getSessionSafe, supabase } from "@/lib/supabase";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Welcome from "../welcome";

export default function Account() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    let mounted = true;

    getSessionSafe().then(({ data }) => {
      if (!mounted) return;
      setIsAuthenticated(!!data.session?.user);
      setReady(true);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(!!session?.user);
      setReady(true);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/(tabs)/account");
  }

  if (!ready) return null;

  if (!isAuthenticated) {
    return <Welcome />;
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.card}>
        <Text style={styles.title}>Account</Text>
        <Text style={styles.sub}>Profile/settings UI goes here.</Text>

        <Pressable
          style={styles.logoutBtn}
          onPress={handleLogout}
        >
          <Text style={styles.logoutText}>Logout</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    padding: 18,
  },
  card: {
    backgroundColor: "#F3E7D3",
    width: "85%",
    padding: 24,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.08)",
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#3B2A1A",
    textAlign: "center",
  },
  sub: {
    marginTop: 8,
    marginBottom: 18,
    color: "rgba(59,42,26,0.75)",
    textAlign: "center",
  },
  logoutBtn: {
    backgroundColor: "#6B3F1D",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 28,
    minWidth: 160,
    alignItems: "center",
  },
  logoutText: { color: "#FFF", fontSize: 17, fontWeight: "700" },
});
