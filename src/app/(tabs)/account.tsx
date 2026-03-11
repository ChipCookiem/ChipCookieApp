import { supabase } from "@/lib/supabase";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Account() {
  const router = useRouter();

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/welcome");
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.card}>
        <Text style={styles.title}>Account Settings</Text>
        <Text style={styles.sub}></Text>

        <Pressable 
         style={({ pressed }) => [styles.basicBtn, pressed && { opacity: 0.85 }]}
         onPress={() => router.push("/accountsettings")}
        >
          <Text style={styles.logoutText}>Account</Text>
        </Pressable>

        {/* <Pressable 
         style={({ pressed }) => [styles.basicBtn, pressed && { opacity: 0.85 }]}
         onPress={() => router.push("/notifications")}
        >
          <Text style={styles.logoutText}>Notifications</Text>
        </Pressable> */}

        <Pressable 
          style={({ pressed }) => [styles.basicBtn, pressed && { opacity: 0.85 }]}
          onPress={() => router.push("/help")}
        >
          <Text style={styles.logoutText}>Help</Text>
        </Pressable>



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
    backgroundColor: "#FFF",
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    backgroundColor: "#EFEFEF",
    width: "85%",
    padding: 24,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#D0D0D0",
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#111",
    textAlign: "center",
  },
  sub: { marginTop: 8, marginBottom: 18, color: "#666", textAlign: "center" },
  
  basicBtn: {
    backgroundColor: "#111",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 28, 
    minWidth: 160,
    alignItems: "center",
    marginBottom: 28, 
  },
  
  logoutBtn: {
    backgroundColor: "brown",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 28,
    minWidth: 160,
    alignItems: "center",
  },
  logoutText: { color: "#FFF", fontSize: 17, fontWeight: "700" },
});
