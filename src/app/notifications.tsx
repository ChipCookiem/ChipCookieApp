import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const theme = {
  bg: "#FFFBF7",
  border: "#D7C3A6",
  primary: "#6B3F1D",
  text: "#3B2A1A",
};

export default function Notifications() {
  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <View style={styles.topBar}>
        <Pressable
          style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.7 }]}
          onPress={() => router.back()}
          hitSlop={12}
        >
          <Ionicons name="arrow-back" size={24} color={theme.primary} />
        </Pressable>
        <Text style={styles.topBarTitle}>Notifications</Text>
        <View style={styles.backBtn} />
      </View>
      <View style={styles.view}>
        <View style={styles.card}>
          <Text style={styles.title}>Notifications</Text>
          <Text style={styles.subtext}>Want to change the way you receive notifications?</Text>
        </View>
      </View>
    </SafeAreaView>




        )
}


const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.bg },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
    backgroundColor: theme.bg,
  },
  backBtn: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  topBarTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: theme.text,
  },
  view: {
    flex: 1,
    backgroundColor: theme.bg,
    alignItems: "center",
    justifyContent: "flex-start",
  },
  title: {
    alignItems: 'center',
    fontSize: 22,
    fontWeight: 700,
    textAlign: 'center',
  }, 

    card: {
    backgroundColor: "#EFEFEF",
    width: "85%",
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#D0D0D0",
    alignItems: "center",
    marginTop: 70,
  },
 
  subtext: {
    alignItems: 'center',
    fontSize: 12,
    marginBottom: 10,
  },


});