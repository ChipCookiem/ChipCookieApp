import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

export default function verifyEmail() {
  const { email, access_token, error_code, error_description, token_hash } =
    useLocalSearchParams<{
      email?: string;
      access_token?: string;
      error_code?: string;
      error_description?: string;
      token_hash?: string;
    }>();
  const router = useRouter();

  const openedFromEmailLink = Boolean(access_token || token_hash || error_code);
  const hasError = Boolean(error_code || error_description);

  return (
    <View style={styles.screen}>
      <View style={styles.card}>
        {openedFromEmailLink ? (
          <>
            <Text style={styles.title}>
              {hasError ? "Verification link issue" : "Thanks for verifying your email!"}
            </Text>
            <Text style={styles.subtitle}>
              {hasError
                ? String(error_description ?? "This link is invalid or expired. Request a new one and try again.")
                : "Your account is verified. You can sign in now."}
            </Text>
          </>
        ) : (
          <>
            <Text style={styles.title}>Verification email sent!</Text>
            <Text style={styles.subtitle}>
              We sent a verification link to {String(email ?? "your email")}. Open it to confirm your account.
            </Text>
          </>
        )}

        <Pressable
          onPress={() => router.replace("/signin")}
          style={({ pressed }) => [styles.button, pressed && { opacity: 0.85 }]}
        >
          <Text style={styles.buttonText}>{hasError ? "Back to Sign In" : "Go to Sign In"}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    padding: 18,
  },
  card: {
    backgroundColor: "#F3E7D3",
    borderRadius: 22,
    padding: 22,
  },

  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#3B2A1A",
    textAlign: "center",
  },

  subtitle: {
    fontSize: 13,
    color: "#5C4A3A",
    textAlign: "center",
    marginTop: 14,
    marginBottom: 4,
  },

  button: {
    backgroundColor: "#6B3F1D",
    borderRadius: 14,
    paddingVertical: 14,
    marginTop: 18,
    alignItems: "center",
  },

  buttonText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 16,
  },

});
