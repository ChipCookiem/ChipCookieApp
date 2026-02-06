import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { supabase } from "../lib/supabase";

const { height } = Dimensions.get("window");

export default function Launch() {
  const [ready, setReady] = useState(false);

  const logoY = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(1)).current;

  const panelY = useRef(new Animated.Value(30)).current;
  const panelOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        router.replace("/(tabs)/menu");
        return;
      }

      setReady(true);

      setTimeout(() => {
        Animated.parallel([
          Animated.timing(logoY, {
            toValue: -height * 0.22, // slide logo up
            duration: 650,
            useNativeDriver: true,
          }),
          Animated.timing(logoScale, {
            toValue: 0.92,
            duration: 650,
            useNativeDriver: true,
          }),
        ]).start(() => {
          Animated.parallel([
            Animated.timing(panelOpacity, {
              toValue: 1,
              duration: 300,
              useNativeDriver: true,
            }),
            Animated.timing(panelY, {
              toValue: 0,
              duration: 300,
              useNativeDriver: true,
            }),
          ]).start();
        });
      }, 450);
    });
  }, []);

  if (!ready) return null;

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.center}>
        <Animated.View
          style={[
            styles.logoPlaceholder,
            { transform: [{ translateY: logoY }, { scale: logoScale }] },
          ]}
        >
          <Image
            source={require("../assets/images/logo.png")}
            style={styles.logoImage}
          />
        </Animated.View>
      </View>

      {/* BEIGE BAR (TALL) */}
      <Animated.View
        style={[
          styles.popup,
          { opacity: panelOpacity, transform: [{ translateY: panelY }] },
        ]}
      >
        <Text style={styles.welcome}>Welcome</Text>
        <Text style={styles.subtitle}>
          Sign in or create an account to continue.
        </Text>

        {/* Buttons stacked */}
        <Pressable
          style={({ pressed }) => [styles.btn, pressed && { opacity: 0.85 }]}
          onPress={() => router.push("/signin")}
        >
          <Text style={styles.btnText}>Sign In</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.btn, pressed && { opacity: 0.85 }]}
          onPress={() => router.push("/signup")}
        >
          <Text style={styles.btnText}>Sign Up</Text>
        </Pressable>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // white background
  screen: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  // logo area
  logoPlaceholder: {
    width: 140,
    height: 140,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "transparent",
    borderWidth: 0,
  },
  logoImage: {
    width: 120,
    height: 120,
    resizeMode: "contain",
  },

  // beige bar
  popup: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,

    height: height * 0.52, // adjust (0.48–0.6) until you like it
    backgroundColor: "#F3E7D3",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 26,
  },
  screen: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    paddingBottom: 0,
  },

  welcome: {
    fontSize: 22,
    fontWeight: "800",
    color: "#3B2A1A",
    marginBottom: 6,
  },

  subtitle: {
    fontSize: 14,
    color: "rgba(59,42,26,0.75)",
    marginBottom: 18,
  },

  // 4) buttons stacked
  btn: {
    backgroundColor: "#6B3F1D",
    paddingVertical: 15,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 12,
  },

  btnText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 16,
  },
});
