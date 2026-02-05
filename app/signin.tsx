import { Link } from "expo-router";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SignIn() {
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.card}>
        {/* Title */}
        <Text style={styles.title}>ChipCookie</Text>
        <Text style={styles.subtitle}>Sign in to continue</Text>

        {/* Email */}
        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.textInput}
          placeholder="you@example.com"
          placeholderTextColor="#666"
          autoCapitalize="none"
        />

        {/* Password */}
        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.textInput}
          placeholder="••••••••"
          placeholderTextColor="#666"
          secureTextEntry
        />

        {/* Button */}
        <Link href={"/home"} style={styles.button}>
          Sign In
        </Link>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  /* White background screen */
  screen: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  /* Grey box */
  card: {
    backgroundColor: "#EFEFEF",
    width: "85%",
    padding: 24,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#D0D0D0",
  },

  /* Title */
  title: {
    fontSize: 32,
    fontWeight: "800",
    color: "#111",
    textAlign: "center",
  },

  subtitle: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginBottom: 20,
  },

  /* Labels */
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111",
    marginBottom: 6,
    marginTop: 10,
  },

  /* Bigger inputs */
  textInput: {
    backgroundColor: "#FFFFFF",
    borderColor: "#D0D0D0",
    borderWidth: 1,
    borderRadius: 12,
    height: 48,
    paddingHorizontal: 14,
    fontSize: 16,
    color: "#111",
  },

  /* Bigger button */
  button: {
    backgroundColor: "#111",
    borderRadius: 14,
    paddingVertical: 14,
    marginTop: 20,
    textAlign: "center",
    fontSize: 17,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
