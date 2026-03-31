import { View, Text, Pressable, StyleSheet, TextInput, Alert } from 'react-native'
import React, { useState } from 'react'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { supabase } from '@/lib/supabase';

export default function VerifyEmail() {
    const { email } = useLocalSearchParams();
    const router = useRouter()
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSignUp() {
        const emailString = email.toString();
        if (!emailString.trim() || !password) {
          Alert.alert("Missing info", "Please fill out all fields.");
          return;
        }
    
        setLoading(true);
    
        const { error } = await supabase.auth.signInWithPassword({
          email: emailString.trim(),
          password,
        });
    
        setLoading(false);
    
        if (error) {
          Alert.alert("Sign up failed", error.message);
          return;
        }
    
        router.replace('/(tabs)/menu');
    }

    return (
        <View style={styles.screen}>
            <View style={styles.card}>
                <Text style={styles.title}>Verification email sent to {email}!</Text>
                <Text style={styles.subtitle}>
                  Once you&apos;ve verified your email, enter your password again to sign in.
                </Text>
                <TextInput 
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor="#666"
                secureTextEntry
                style={styles.input}
                />
                <Pressable
                    onPress={handleSignUp}
                    disabled={loading}
                    style={({ pressed }) => [
                    styles.button,
                    pressed && { opacity: 0.85 },
                    loading && { opacity: 0.6 },
                    ]}
                >
                    <Text style={styles.buttonText}>Sign In</Text>
                </Pressable>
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
  input: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#D7C3A6",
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
    margin: 15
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
