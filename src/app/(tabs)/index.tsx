import { router } from "expo-router";
import { useEffect, useRef } from "react";
import {
    Animated,
    Dimensions,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { height } = Dimensions.get("window");

export default function AuthLanding() {
  const logoY = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(1)).current;

  const panelY = useRef(new Animated.Value(40)).current;
  const panelOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const timeout = setTimeout(() => {
      Animated.parallel([
        Animated.timing(logoY, {
          toValue: -height * 0.25,
          duration: 650,
          useNativeDriver: true,
        }),
        Animated.timing(logoScale, {
          toValue: 0.9,
          duration: 650,
          useNativeDriver: true,
        }),
      ]).start(() => {
        Animated.parallel([
          Animated.timing(panelOpacity, {
            toValue: 1,
            duration: 350,
            useNativeDriver: true,
          }),
          Animated.timing(panelY, {
            toValue: 0,
            duration: 350,
            useNativeDriver: true,
          }),
        ]).start();
      });
    }, 450);

    return () => clearTimeout(timeout);
  }, []);

  return (
    <SafeAreaView style={styles.screen}>
      {/* LOGO AREA */}
      <View style={styles.center}>
        <Animated.View
          style={[
            styles.logoWrap,
            {
              transform: [{ translateY: logoY }, { scale: logoScale }],
            },
          ]}
        >
          <Text style={styles.emoji}>🍪</Text>

          <Text style={styles.title}>ChipCookie</Text>

          <Text style={styles.tagline}>Fresh cookies. Fast pickup.</Text>
        </Animated.View>
      </View>

      {/* POPUP BAR */}
      <Animated.View
        style={[
          styles.popup,
          {
            opacity: panelOpacity,
            transform: [{ translateY: panelY }],
          },
        ]}
      >
        <Text style={styles.welcome}>Welcome</Text>

        <Text style={styles.subtitle}>
          Sign in or create an account to continue.
        </Text>

        <View style={styles.buttons}>
          {/* <Pressable
            style={({ pressed }) => [styles.btn, pressed && { opacity: 0.85 }]}
            onPress={() => router.push("/menu/signin")}
          >
            <Text style={styles.btnText}>Sign In</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.btn, pressed && { opacity: 0.85 }]}
            onPress={() => router.push("/menu/signup")}
          >
            <Text style={styles.btnText}>Sign Up</Text>
          </Pressable> */}
        </View>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#ff4d6d",
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },

  logoWrap: {
    alignItems: "center",
  },

  emoji: {
    fontSize: 64,
    marginBottom: 4,
  },

  title: {
    fontSize: 34,
    fontWeight: "900",
    color: "white",
  },

  tagline: {
    marginTop: 6,
    fontSize: 14,
    color: "rgba(255,255,255,0.9)",
  },

  // Beige panel
  popup: {
    backgroundColor: "#F3E7D3",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 26,
  },

  welcome: {
    fontSize: 18,
    fontWeight: "800",
    color: "#3B2A1A",
    marginBottom: 4,
  },

  subtitle: {
    fontSize: 13,
    color: "rgba(59,42,26,0.75)",
    marginBottom: 14,
  },

  buttons: {
    flexDirection: "row",
    gap: 12,
  },

  btn: {
    flex: 1,
    backgroundColor: "#6B3F1D",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },

  btnText: {
    color: "white",
    fontWeight: "800",
    fontSize: 16,
  },
});
