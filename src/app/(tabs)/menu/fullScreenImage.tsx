import { NutritionFactsLabel } from "@/src/components/NutritionFactsLabel";
import {
  COOKIES_AND_CREAM_SMORE_NUTRITION,
  type NutritionData,
  hasCompleteNutritionFacts,
  isCookiesAndCreamSmore,
} from "@/lib/nutritionFacts";
import { supabase } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useMemo, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function TopBar() {
  return (
    <View style={styles.topBar}>
      <Pressable
        style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.7 }]}
        onPress={() => router.back()}
        hitSlop={12}
      >
        <Ionicons name="arrow-back" size={24} color="#6B3F1D" />
      </Pressable>
      <Text style={styles.topBarTitle}>Nutrition Facts</Text>
      <View style={styles.backBtn} />
    </View>
  );
}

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

  const [nutritionFromDb, setNutritionFromDb] = useState<NutritionData | null>(null);
  const [nameFromDb, setNameFromDb] = useState<string | null>(null);
  const [loadingNutrition, setLoadingNutrition] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function loadNutritionData() {
      if (!Number.isFinite(itemId)) {
        if (mounted) {
          setNutritionFromDb(null);
          setNameFromDb(null);
          setLoadingNutrition(false);
        }
        return;
      }

      const { data, error } = await supabase
        .from("menu_items")
        .select("name,nutrition_data")
        .eq("id", itemId)
        .single();

      if (!mounted) return;
      if (!error && data) {
        setNameFromDb(typeof data.name === "string" ? data.name : null);
        setNutritionFromDb((data.nutrition_data as NutritionData | null) ?? null);
      } else {
        setNutritionFromDb(null);
        setNameFromDb(null);
      }
      setLoadingNutrition(false);
    }

    void loadNutritionData();
    return () => {
      mounted = false;
    };
  }, [itemId]);

  const resolvedProductName = cookieName || nameFromDb || "";

  const effectiveNutrition = useMemo((): NutritionData | null => {
    if (nutritionFromDb && hasCompleteNutritionFacts(nutritionFromDb)) {
      return nutritionFromDb;
    }
    if (isCookiesAndCreamSmore(resolvedProductName)) {
      return COOKIES_AND_CREAM_SMORE_NUTRITION;
    }
    return null;
  }, [nutritionFromDb, resolvedProductName]);

  const showCodedLabel =
    !!effectiveNutrition && hasCompleteNutritionFacts(effectiveNutrition);

  if (showCodedLabel && effectiveNutrition) {
    return (
      // Only inset the top (notch); bottom inset would stack above the tab bar and clip scroll content.
      <SafeAreaView style={styles.screen} edges={["top"]}>
        <TopBar />
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <NutritionFactsLabel
            data={effectiveNutrition}
            productName={resolvedProductName || undefined}
          />
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.imageScreen} edges={["top"]}>
      <TopBar />
      {uri ? (
        <Image source={{ uri }} style={styles.imageLabel} resizeMode="contain" />
      ) : (
        <View style={styles.emptyFallback}>
          <Text style={styles.emptyFallbackTitle}>Nutrition label unavailable</Text>
          <Text style={styles.emptyFallbackText}>
            {loadingNutrition
              ? "Loading nutrition information..."
              : isCookiesAndCreamSmore(resolvedProductName)
                ? "Something went wrong loading this item."
                : "Coded nutrition labels are available for select items. This product does not have one yet."}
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
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E0E0E0",
    backgroundColor: "#FFFFFF",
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
    backgroundColor: "#FFFFFF",
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
    alignItems: "stretch",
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
