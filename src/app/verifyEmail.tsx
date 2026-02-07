import { View, Text, Pressable, StyleSheet } from 'react-native'
import React, { useState } from 'react'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { supabase } from '@/lib/supabase';

export default function verifyEmail() {
    const { email } = useLocalSearchParams();
    const [errorMessage, setErrorMessage] = useState("");
    const router = useRouter()

    async function checkVerification() {
        const {data: {user}} = await supabase.auth.getUser();
        if (!user || !user.email_confirmed_at) {
            setErrorMessage("User not yet verified");
        } else {
            router.replace('/(tabs)');
        }
    }

    return (
        <View style={styles.screen}>
            <View style={styles.card}>
                <Text style={styles.title}>Verification email sent to {email}!</Text>
                <Pressable 
                onPress={checkVerification}
                style={({ pressed }) => [styles.button, pressed && { opacity: 0.85 }]}
                >
                    <Text style={styles.buttonText}>I verified my email</Text>
                </Pressable>
                <Text style={styles.subtitle}>{errorMessage}</Text>
            </View>
        </View>
    )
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
    marginTop: 15
  },

  label: {
    color: "#3B2A1A",
    fontWeight: "600",
    marginTop: 10,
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

  backText: {
    textAlign: "center",
    marginTop: 14,
    color: "#6B3F1D",
    fontWeight: "700",
  },
});
