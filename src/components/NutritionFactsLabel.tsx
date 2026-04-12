import React from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  type NutritionData,
  nutritionRowsFromData,
} from "@/lib/nutritionFacts";

type Props = {
  data: NutritionData;
  productName?: string;
};

const INK = "#000000";
/** Outer card: soft border like the reference mock, not a heavy black frame. */
const CARD_BORDER = "#D8D8D8";

/**
 * Nutrition Facts layout aligned with a standard digital label:
 * serving lines → amount per serving → calories → table with Nutrient / Amount per cookie.
 */
export function NutritionFactsLabel({ data, productName }: Props) {
  const rows = nutritionRowsFromData(data);
  const calories =
    data.calories !== undefined && data.calories !== null
      ? String(data.calories)
      : "—";

  const servings =
    data.servings_per_recipe !== undefined &&
    data.servings_per_recipe !== null &&
    String(data.servings_per_recipe).length > 0
      ? String(data.servings_per_recipe)
      : "—";

  return (
    <View style={styles.panel} accessibilityRole="text">
      <Text style={styles.title}>Nutrition Facts</Text>
      {productName ? (
        <Text style={styles.productLine} numberOfLines={2}>
          {productName}
        </Text>
      ) : null}

      <View style={styles.ruleThick} />

      <Text style={styles.servingLine}>
        <Text style={styles.servingLabel}>Serving size: </Text>
        {data.serving_size || "—"}
      </Text>
      <Text style={styles.servingLine}>
        <Text style={styles.servingLabel}>Servings per recipe: </Text>
        {servings}
      </Text>

      <View style={styles.ruleMedium} />

      <Text style={styles.amountPerServing}>Amount per serving</Text>

      <View style={styles.calorieBlock}>
        <Text style={styles.caloriesWord}>Calories</Text>
        <Text style={styles.caloriesNumber}>{calories}</Text>
      </View>

      <View style={styles.ruleThick} />

      <View style={styles.tableHeaderRow}>
        <Text style={styles.tableHeaderLeft}>Nutrient</Text>
        <Text style={styles.tableHeaderRight}>Amount per cookie</Text>
      </View>
      <View style={styles.ruleThin} />

      {rows.map((row) => (
        <View
          key={row.label}
          style={[
            styles.nutrientRow,
            row.indent ? styles.nutrientRowIndented : null,
            styles.nutrientRowBorder,
          ]}
        >
          <Text
            style={[
              styles.nutrientName,
              row.indent ? styles.subNutrient : styles.mainNutrient,
            ]}
          >
            {row.label}
          </Text>
          <Text style={styles.nutrientAmt}>{row.value}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    alignSelf: "center",
    width: "100%",
    maxWidth: 400,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: CARD_BORDER,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 16,
  },
  title: {
    fontSize: 34,
    fontWeight: "900",
    color: INK,
    letterSpacing: -0.3,
    lineHeight: 38,
  },
  productLine: {
    marginTop: 8,
    fontSize: 17,
    fontWeight: "700",
    color: INK,
    lineHeight: 22,
  },
  ruleThick: {
    height: 10,
    backgroundColor: INK,
    marginTop: 10,
    marginBottom: 8,
  },
  ruleMedium: {
    height: 5,
    backgroundColor: INK,
    marginVertical: 8,
  },
  ruleThin: {
    height: StyleSheet.hairlineWidth,
    minHeight: 1,
    backgroundColor: INK,
    marginBottom: 2,
  },
  servingLine: {
    fontSize: 16,
    color: INK,
    marginBottom: 4,
    lineHeight: 22,
  },
  servingLabel: {
    fontWeight: "700",
  },
  amountPerServing: {
    fontSize: 14,
    fontWeight: "800",
    color: INK,
    marginBottom: 6,
  },
  calorieBlock: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingBottom: 2,
    paddingTop: 2,
  },
  caloriesWord: {
    fontSize: 30,
    fontWeight: "900",
    color: INK,
    lineHeight: 34,
  },
  caloriesNumber: {
    fontSize: 48,
    fontWeight: "900",
    color: INK,
    lineHeight: 52,
    letterSpacing: -1.5,
  },
  tableHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  tableHeaderLeft: {
    fontSize: 13,
    fontWeight: "800",
    color: INK,
  },
  tableHeaderRight: {
    fontSize: 13,
    fontWeight: "800",
    color: INK,
    textAlign: "right",
    flex: 1,
    marginLeft: 12,
  },
  nutrientRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 2,
    gap: 10,
  },
  nutrientRowIndented: {
    paddingLeft: 14,
  },
  nutrientRowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#CCCCCC",
  },
  nutrientName: {
    flex: 1,
    fontSize: 16,
    color: INK,
    lineHeight: 22,
  },
  mainNutrient: {
    fontWeight: "800",
  },
  subNutrient: {
    fontWeight: "400",
    fontSize: 15,
  },
  nutrientAmt: {
    fontSize: 16,
    fontWeight: "600",
    color: INK,
    textAlign: "right",
    minWidth: 96,
  },
});
