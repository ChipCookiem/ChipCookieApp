import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Previous() {
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.card}>
        <Text style={styles.title}>Previous Orders</Text>
        <Text style={styles.sub}>Order history UI goes here.</Text>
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
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#111",
    textAlign: "center",
  },
  sub: { marginTop: 8, color: "#666", textAlign: "center" },
});
