// What we store in menu_items.nutrition_data (JSON)
export type NutritionData = {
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

// normalizeProductName makes a name plain text so we can match two strings
function normalizeProductName(name: string) {
  return name
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// Coded nutrition for the Cookies & Cream Smore item
export const COOKIES_AND_CREAM_SMORE_NUTRITION: NutritionData = {
  serving_size: "1 cookie (100 g)",
  servings_per_recipe: 10,
  calories: 578,
  total_fat: "30.7 g",
  saturated_fat: "12.5 g",
  trans_fat: "0.4 g",
  cholesterol: "48 mg",
  sodium: "350 mg",
  total_carbohydrates: "70.3 g",
  dietary_fiber: "3.6 g",
  total_sugars: "42 g",
  added_sugars: "40 g",
};

// isCookiesAndCreamSmore returns true when the name is that product
export function isCookiesAndCreamSmore(productName: string | undefined | null) {
  if (!productName) return false;
  return normalizeProductName(productName) === normalizeProductName("Cookies & Cream Smore");
}

// nutritionRowsFromData builds the list of label lines from the JSON
export function nutritionRowsFromData(data: NutritionData) {
  return [
    { label: "Total Fat", value: data.total_fat, indent: 0 },
    { label: "Saturated Fat", value: data.saturated_fat, indent: 1 },
    { label: "Trans Fat", value: data.trans_fat, indent: 1 },
    { label: "Cholesterol", value: data.cholesterol, indent: 0 },
    { label: "Sodium", value: data.sodium, indent: 0 },
    { label: "Total Carbohydrates", value: data.total_carbohydrates, indent: 0 },
    { label: "Dietary Fiber", value: data.dietary_fiber, indent: 1 },
    { label: "Total Sugars", value: data.total_sugars, indent: 1 },
    { label: "Added Sugars", value: data.added_sugars, indent: 1 },
  ].filter((row) => !!row.value);
}

// hasCompleteNutritionFacts is true if we have calories and at least one row to show
export function hasCompleteNutritionFacts(data: NutritionData | null | undefined) {
  if (!data?.calories) return false;
  return nutritionRowsFromData(data).length > 0;
}
