import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { supabase } from "../lib/supabase";

const COLORS = {
  WHITE: "#FFFFFF",
  BEIGE: "#F3E7D3",
  BROWN: "#6B3F1D",
  DARK: "#3B2A1A",
};

export default function Home() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function check() {
      const { data } = await supabase.auth.getSession();
      if (!mounted) return;

      if (data.session) {
        router.replace("/(tabs)/menu");
        return;
      }

      setChecking(false);
    }

    check();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (session) router.replace("/(tabs)/menu");
      },
    );

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe?.();
    };
  }, [router]);

  if (checking) return null;

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.center}>
        <Text style={styles.title}>ChipCookie</Text>
        <Text style={styles.tagline}>Fresh cookies. Fast pickup.</Text>

        <View style={styles.panel}>
          <Text style={styles.welcome}>Welcome</Text>
          <Text style={styles.subtitle}>
            Sign in or create an account to continue.
          </Text>

          <Pressable
            style={({ pressed }) => [
              styles.button,
              pressed && { opacity: 0.85 },
            ]}
            onPress={() => router.push("/signin")}
          >
            <Text style={styles.buttonText}>Sign In</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.button,
              pressed && { opacity: 0.85 },
            ]}
            onPress={() => router.push("/signup")}
          >
            <Text style={styles.buttonText}>Sign Up</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.WHITE },
  center: { flex: 1, padding: 18, justifyContent: "center" },

  title: {
    fontSize: 40,
    fontWeight: "900",
    color: COLORS.DARK,
    textAlign: "center",
  },

  tagline: {
    marginTop: 6,
    fontSize: 14,
    color: "rgba(59,42,26,0.75)",
    textAlign: "center",
    marginBottom: 20,
  },

  panel: {
    backgroundColor: COLORS.BEIGE,
    borderRadius: 22,
    padding: 18,
  },

  welcome: { fontSize: 18, fontWeight: "900", color: COLORS.DARK },

  subtitle: {
    marginTop: 6,
    fontSize: 13,
    color: "rgba(59,42,26,0.75)",
    marginBottom: 14,
  },

  button: {
    backgroundColor: COLORS.BROWN,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 12,
  },

  buttonText: { color: COLORS.WHITE, fontWeight: "900", fontSize: 16 },
});
