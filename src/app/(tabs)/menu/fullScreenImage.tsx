import { Ionicons } from "@expo/vector-icons";
import { supabase } from "@/lib/supabase";
import React, { useEffect, useMemo, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type NutritionData = {
  serving_size?: string | null;
  servings_per_recipe?: number | string | null;
  calories?: number | string | null;
  total_fat?: string | null;
  saturated_fat?: string | null;
  trans_fat?: string | null;
  cholesterol?: string | null;
  sodium?: string | null;
  total_carbohydrates?: string | null;
  dietary_fiber?: string | null;
  total_sugars?: string | null;
  added_sugars?: string | null;
};

export default function FullScreenImage() {
  const params = useLocalSearchParams<{
    uri?: string;
    cookieName?: string;
    itemId?: string;
  }>();
  const uri = typeof params.uri === "string" ? params.uri : "";
  const cookieName = typeof params.cookieName === "string" ? params.cookieName : "";
  const itemId =
    typeof params.itemId === "string" && params.itemId.length > 0
      ? Number(params.itemId)
      : NaN;
  const [nutritionData, setNutritionData] = useState<NutritionData | null>(null);
  const [loadingNutrition, setLoadingNutrition] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function loadNutritionData() {
      if (!Number.isFinite(itemId)) {
        if (mounted) {
          setNutritionData(null);
          setLoadingNutrition(false);
        }
        return;
      }

      const { data } = await supabase
        .from("menu_items")
        .select("nutrition_data")
        .eq("id", itemId)
        .single();

      if (!mounted) return;
      setNutritionData((data?.nutrition_data as NutritionData | null) ?? null);
      setLoadingNutrition(false);
    }

    void loadNutritionData();
    return () => {
      mounted = false;
    };
  }, [itemId]);

  const nutritionRows = useMemo(() => {
    if (!nutritionData) return [];
    return [
      { label: "Total Fat", value: nutritionData.total_fat },
      { label: "Saturated Fat", value: nutritionData.saturated_fat },
      { label: "Trans Fat", value: nutritionData.trans_fat },
      { label: "Cholesterol", value: nutritionData.cholesterol },
      { label: "Sodium", value: nutritionData.sodium },
      { label: "Total Carbohydrates", value: nutritionData.total_carbohydrates },
      { label: "Dietary Fiber", value: nutritionData.dietary_fiber },
      { label: "Total Sugars", value: nutritionData.total_sugars },
      { label: "Added Sugars", value: nutritionData.added_sugars },
    ].filter((row) => !!row.value);
  }, [nutritionData]);

  const hasStructuredNutrition =
    !!nutritionData && !!nutritionData.calories && nutritionRows.length > 0;

  if (hasStructuredNutrition) {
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
            <Text style={styles.cookieName}>{cookieName || "Cookie"}</Text>

            <View style={styles.ruleThick} />
            <Text style={styles.metaText}>
              Serving size: {nutritionData.serving_size || "1 cookie"}
            </Text>
            <Text style={styles.metaText}>
              Servings per recipe: {nutritionData.servings_per_recipe || "—"}
            </Text>
            <View style={styles.rule} />

            <View style={styles.calorieRow}>
              <Text style={styles.caloriesLabel}>Calories</Text>
              <Text style={styles.caloriesValue}>{nutritionData.calories}</Text>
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
      {uri ? (
        <Image source={{ uri }} style={styles.imageLabel} resizeMode="contain" />
      ) : (
        <View style={styles.emptyFallback}>
          <Text style={styles.emptyFallbackTitle}>Nutrition label unavailable</Text>
          <Text style={styles.emptyFallbackText}>
            {loadingNutrition
              ? "Loading nutrition information..."
              : "No nutrition form data or image was found for this item yet."}
          </Text>
        </View>
      )}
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
  emptyFallback: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
    gap: 10,
  },
  emptyFallbackTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#3B2A1A",
  },
  emptyFallbackText: {
    fontSize: 14,
    color: "#7A6A5A",
    textAlign: "center",
    lineHeight: 20,
  },
});