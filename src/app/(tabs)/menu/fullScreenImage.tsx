import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { router, useLocalSearchParams } from "expo-router";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function FullScreenImage() {
  const params = useLocalSearchParams<{ uri?: string; cookieName?: string }>();
  const uri = typeof params.uri === "string" ? params.uri : "";
  const cookieName = typeof params.cookieName === "string" ? params.cookieName : "";
  const normalizedName = cookieName.toLowerCase().replace(/\s+/g, " ").trim();
  const isCookiesAndCreamSmore =
    normalizedName.includes("cookies") &&
    normalizedName.includes("cream") &&
    normalizedName.includes("smore");

  if (isCookiesAndCreamSmore) {
    const nutritionRows = [
      { label: "Total Fat", value: "30.7 g" },
      { label: "Saturated Fat", value: "12.5 g" },
      { label: "Trans Fat", value: "0.4 g" },
      { label: "Cholesterol", value: "48 mg" },
      { label: "Sodium", value: "350 mg" },
      { label: "Total Carbohydrates", value: "70.3 g" },
      { label: "Dietary Fiber", value: "3.6 g" },
      { label: "Total Sugars", value: "42 g" },
      { label: "Added Sugars", value: "40 g" },
    ];

    return (
      <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
        <View style={styles.topBar}>
          <Pressable
            style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.7 }]}
            onPress={() => router.back()}
            hitSlop={12}
          >
            <Ionicons name="arrow-back" size={24} color="#6B3F1D" />
          </Pressable>
          <Text style={styles.topBarTitle}>Nutrition label</Text>
          <View style={styles.backBtn} />
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.card}>
            <Text style={styles.labelTitle}>Nutrition Facts</Text>
            <Text style={styles.cookieName}>Cookies & Cream Smore</Text>

            <View style={styles.ruleThick} />
            <Text style={styles.metaText}>Serving size: 1 cookie (100 g)</Text>
            <Text style={styles.metaText}>Servings per recipe: 10</Text>
            <View style={styles.rule} />

            <View style={styles.calorieRow}>
              <Text style={styles.caloriesLabel}>Calories</Text>
              <Text style={styles.caloriesValue}>578</Text>
            </View>

            <View style={styles.ruleThick} />
            <View style={styles.headerRow}>
              <Text style={styles.headerLeft}>Nutrient</Text>
              <Text style={styles.headerRight}>Amount per cookie</Text>
            </View>
            <View style={styles.rule} />

            {nutritionRows.map((row) => (
              <View key={row.label} style={styles.nutrientRow}>
                <Text style={styles.nutrientLabel}>{row.label}</Text>
                <Text style={styles.nutrientValue}>{row.value}</Text>
              </View>
            ))}

            <Text style={styles.footnote}>
              Example of how a non-image nutrition label can look in-app.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.imageScreen} edges={["top", "bottom"]}>
      <View style={styles.topBar}>
        <Pressable
          style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.7 }]}
          onPress={() => router.back()}
          hitSlop={12}
        >
          <Ionicons name="arrow-back" size={24} color="#6B3F1D" />
        </Pressable>
        <Text style={styles.topBarTitle}>Nutrition label</Text>
        <View style={styles.backBtn} />
      </View>
      <Image source={{ uri }} style={styles.imageLabel} resizeMode="contain" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#D7C3A6",
    backgroundColor: "#FFFBF7",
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
    color: "#3B2A1A",
  },
  screen: {
    flex: 1,
    backgroundColor: "#FFFBF7",
  },
  content: {
    padding: 14,
    paddingBottom: 28,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#D6D6D6",
  },
  labelTitle: {
    fontSize: 34,
    fontWeight: "900",
    color: "#111111",
    letterSpacing: 0.2,
  },
  cookieName: {
    marginTop: 4,
    fontSize: 18,
    fontWeight: "700",
    color: "#222222",
  },
  metaText: {
    fontSize: 17,
    fontWeight: "600",
    color: "#222222",
    marginBottom: 3,
  },
  calorieRow: {
    marginTop: 4,
    marginBottom: 4,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  caloriesLabel: {
    fontSize: 26,
    fontWeight: "800",
    color: "#111111",
  },
  caloriesValue: {
    fontSize: 42,
    fontWeight: "900",
    color: "#111111",
    lineHeight: 44,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 2,
    marginBottom: 2,
  },
  headerLeft: {
    fontSize: 14,
    fontWeight: "800",
    color: "#111111",
  },
  headerRight: {
    fontSize: 14,
    fontWeight: "800",
    color: "#111111",
  },
  nutrientRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#E7E7E7",
    paddingVertical: 9,
  },
  nutrientLabel: {
    fontSize: 18,
    color: "#111111",
    fontWeight: "600",
  },
  nutrientValue: {
    fontSize: 18,
    color: "#111111",
    fontWeight: "500",
  },
  ruleThick: {
    height: 6,
    backgroundColor: "#111111",
    marginVertical: 9,
  },
  rule: {
    height: 2,
    backgroundColor: "#111111",
    marginVertical: 7,
  },
  footnote: {
    marginTop: 12,
    fontSize: 13,
    color: "#666666",
    fontStyle: "italic",
  },
  imageScreen: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  imageLabel: {
    flex: 1,
    width: "100%",
  },
});