import { getPublicURL, pickImage, uploadImage } from '@/lib/image-upload';
import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Image, Modal, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MenuItem, useAdminContext } from '../../../../context/adminContext';

type NutritionFormState = {
  servingSize: string;
  servingsPerRecipe: string;
  calories: string;
  totalFat: string;
  saturatedFat: string;
  transFat: string;
  cholesterol: string;
  sodium: string;
  totalCarbohydrates: string;
  dietaryFiber: string;
  totalSugars: string;
  addedSugars: string;
};

const initialNutritionState: NutritionFormState = {
  servingSize: "",
  servingsPerRecipe: "",
  calories: "",
  totalFat: "",
  saturatedFat: "",
  transFat: "",
  cholesterol: "",
  sodium: "",
  totalCarbohydrates: "",
  dietaryFiber: "",
  totalSugars: "",
  addedSugars: "",
};

/** Strip trailing " g" / " mg" from DB values so admins only edit the number. */
function stripNutritionUnit(raw: string | number | null | undefined): string {
  if (raw === null || raw === undefined) return "";
  const s = String(raw).trim();
  if (!s) return "";
  return s.replace(/\s*(mg|g)\s*$/i, "").trim();
}

function formatGramField(value: string): string | null {
  const v = value.trim();
  if (!v) return null;
  return `${v} g`;
}

function formatMgField(value: string): string | null {
  const v = value.trim();
  if (!v) return null;
  return `${v} mg`;
}

/** PostgREST: column not in schema (e.g. migration not applied on Supabase). */
function isNutritionColumnMissingError(error: { code?: string; message?: string } | null): boolean {
  if (!error?.message) return false;
  const m = error.message.toLowerCase();
  return error.code === "PGRST204" && m.includes("nutrition_data");
}

const NUTRITION_DB_SETUP_MESSAGE =
  "The menu_items table needs a nutrition_data column. In the Supabase Dashboard, open SQL Editor and run the script: data/add_menu_item_nutrition_data.sql (adds the column). Then upload again.";

/** Matches cart / order success modals (`order.tsx`). */
const MODAL_COLORS = {
  BEIGE: "#F3E7D3",
  BROWN: "#6B3F1D",
  DARK: "#3B2A1A",
  WHITE: "#FFFFFF",
};

/** Allow digits and a single decimal point for nutrition amounts. */
function sanitizeNumericInput(next: string): string {
  const cleaned = next.replace(/[^0-9.]/g, "");
  const firstDot = cleaned.indexOf(".");
  if (firstDot === -1) return cleaned;
  return cleaned.slice(0, firstDot + 1) + cleaned.slice(firstDot + 1).replace(/\./g, "");
}

function NumericUnitField(props: {
  label: string;
  unit: "g" | "mg";
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  const { label, unit, value, onChange, placeholder } = props;
  return (
    <>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputWithSuffix}>
        <TextInput
          style={styles.inputWithSuffixField}
          placeholder={placeholder}
          placeholderTextColor="#7A6A5A"
          keyboardType="decimal-pad"
          value={value}
          onChangeText={(v) => onChange(sanitizeNumericInput(v))}
        />
        <Text style={styles.inputSuffix}>{unit}</Text>
      </View>
    </>
  );
}

export default function CreateItem() {
  const insets = useSafeAreaInsets();
  const [itemName, setItemName] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [price, setPrice] = useState<string>("");
  const [itemImageFile, setItemImageFile] = useState<ImagePicker.ImagePickerAsset>();
  const [itemImageURL, setItemImageURL] = useState<string>("");
  const [nutritionData, setNutritionData] = useState<NutritionFormState>(initialNutritionState);
  const [isHidden, setIsHidden] = useState<boolean>(false);
  const [uploadConfirmVisible, setUploadConfirmVisible] = useState(false);
  const [clearConfirmVisible, setClearConfirmVisible] = useState(false);
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [successModalBody, setSuccessModalBody] = useState("");
  const successAfterDismissRef = useRef<"clear" | "back" | null>(null);
  const { items } = useAdminContext();
  const { id } = useLocalSearchParams(); //load existing ID 

  const loadExistingItem = () => {
    if (!items) return;
    const item: MenuItem | undefined = items.find((i: MenuItem) => i.id === Number(id));
    if (!item) return;
    
    setItemName(item.name);
    setDescription(item.description);
    formatPrice(`${item.price}`);
    setIsHidden(!item.is_active);
    setItemImageURL(item.item_image_url);
    const existingNutrition = item.nutrition_data ?? {};
    setNutritionData({
      servingSize: `${existingNutrition.serving_size ?? ""}`,
      servingsPerRecipe: `${existingNutrition.servings_per_recipe ?? ""}`,
      calories: `${existingNutrition.calories ?? ""}`,
      totalFat: stripNutritionUnit(existingNutrition.total_fat),
      saturatedFat: stripNutritionUnit(existingNutrition.saturated_fat),
      transFat: stripNutritionUnit(existingNutrition.trans_fat),
      cholesterol: stripNutritionUnit(existingNutrition.cholesterol),
      sodium: stripNutritionUnit(existingNutrition.sodium),
      totalCarbohydrates: stripNutritionUnit(existingNutrition.total_carbohydrates),
      dietaryFiber: stripNutritionUnit(existingNutrition.dietary_fiber),
      totalSugars: stripNutritionUnit(existingNutrition.total_sugars),
      addedSugars: stripNutritionUnit(existingNutrition.added_sugars),
    });
  }

  const formatPrice = (price: string) => {
    const formattedPrice = Number(price).toPrecision(3);
    setPrice(`${formattedPrice}`);
  }

  //upon rendering the view, load input fields with menu item data based on the menu item ID passed in 
  useEffect(() => {
    if (!id || !items) return;
    loadExistingItem();
  }, [id, items]);

  function openUploadConfirm() {
    setUploadConfirmVisible(true);
  }

  async function handleItemUpload() {
    // Check for missing form fields
    if (!itemName || !description || !price) {
      Alert.alert("Missing fields", "One or more fields are missing data");
      return;
    }

    //if the item is being edited, ensure an existing item image is present
    if (id && !itemImageURL) {
      Alert.alert("Missing fields", "Item image is missing");
      return;
    };

    //check price is a number
    if (Number.isNaN(Number(price))) {
      Alert.alert("Price error", "Price should be a number");
      return;
    }

    if (!nutritionData.servingSize || !nutritionData.calories) {
      Alert.alert("Missing nutrition info", "Serving size and calories are required.");
      return;
    }

    const normalizedNutritionData = {
      serving_size: nutritionData.servingSize,
      servings_per_recipe: nutritionData.servingsPerRecipe ? Number(nutritionData.servingsPerRecipe) : null,
      calories: nutritionData.calories ? Number(nutritionData.calories) : null,
      total_fat: formatGramField(nutritionData.totalFat),
      saturated_fat: formatGramField(nutritionData.saturatedFat),
      trans_fat: formatGramField(nutritionData.transFat),
      cholesterol: formatMgField(nutritionData.cholesterol),
      sodium: formatMgField(nutritionData.sodium),
      total_carbohydrates: formatGramField(nutritionData.totalCarbohydrates),
      dietary_fiber: formatGramField(nutritionData.dietaryFiber),
      total_sugars: formatGramField(nutritionData.totalSugars),
      added_sugars: formatGramField(nutritionData.addedSugars),
    };

    // Define image file names
    const now = Date.now()
    const itemImageName = `${now}.png`;
    
    //if an existing item has not been loaded (item is being created, not edited)...
    //upload the images and then insert the data. 
    if (!id) {
      if (!itemImageFile) {
        Alert.alert("Missing fields", "Item image is missing");
        return;
      }
      await uploadImage("menu_items", itemImageName, itemImageFile);

      const itemImageURL = getPublicURL("menu_items", itemImageName);

      // Insert the image URL and other data into the database table
      const { data: insertData, error: insertError } = await supabase
        .from('menu_items') 
        .insert([
          { 
            name: itemName, 
            description: description, 
            price: price,
            item_image_url: itemImageURL,
            nutrition_data: normalizedNutritionData,
            is_active: !isHidden 
          },
        ]);
  
      if (insertError) {
        console.error("Database insert error:", insertError);
        if (isNutritionColumnMissingError(insertError)) {
          Alert.alert("Database setup required", NUTRITION_DB_SETUP_MESSAGE);
        } else {
          Alert.alert("Could not create item", insertError.message ?? "Unknown error");
        }
      } else {
        successAfterDismissRef.current = "clear";
        setSuccessModalBody(`${itemName} has been successfully created.`);
        setSuccessModalVisible(true);
      }
      return;
    } //end if

    //the item exists (the item is being edited)...
    //Step 1: remove the existing images if they have been modified
    let newItemImageURL;
    if (itemImageFile) {
      const itemImageNameInStorage = itemImageURL?.split('/').at(-1);
      await supabase.storage.from('images').remove([`menu_items/${itemImageNameInStorage}`]);

      //upload item image
      await uploadImage("menu_items", itemImageName, itemImageFile);
      newItemImageURL = getPublicURL("menu_items", itemImageName);
    }
  
    //step 2: update the item information in the DB
    const { data: updateData, error: updateError } = await supabase
      .from('menu_items')
      .update([
        {
          name: itemName, 
          description: description, 
          price: price,
          item_image_url: newItemImageURL ?? itemImageURL,
          nutrition_data: normalizedNutritionData,
          is_active: !isHidden 
        }
      ])
      .eq("id", id) // item to update 

    if (updateError) {
      console.error("Database update error:", updateError);
      if (isNutritionColumnMissingError(updateError)) {
        Alert.alert("Database setup required", NUTRITION_DB_SETUP_MESSAGE);
      } else {
        Alert.alert("Could not update item", updateError.message ?? "Unknown error");
      }
    } else {
      successAfterDismissRef.current = "back";
      setSuccessModalBody(`${itemName} has been successfully updated.`);
      setSuccessModalVisible(true);
    }
  }

  function openClearConfirm() {
    setClearConfirmVisible(true);
  }

  const clearItem = () => {
    setItemName("");
    setDescription("");
    setPrice("");
    setItemImageFile(undefined);
    setIsHidden(false);
    setItemImageURL("");
    setNutritionData(initialNutritionState);
  };

  function dismissSuccessModal() {
    setSuccessModalVisible(false);
    const action = successAfterDismissRef.current;
    successAfterDismissRef.current = null;
    if (action === "clear") clearItem();
    else if (action === "back") router.back();
  }

  return (
    <>
    <ScrollView contentContainerStyle={styles.screen}>
      <View style={[styles.topBar, { marginTop: insets.top + 4 }]}>
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [styles.backButton, pressed && { opacity: 0.75 }]}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="chevron-back" size={24} color="#6B3F1D" />
        </Pressable>
        <Text style={styles.topBarTitle}>{id ? "Edit Item" : "Create Item"}</Text>
        <View style={styles.topBarSpacer} />
      </View>
      <View style={styles.card}>

          <Text style={styles.label}>Name</Text>
          <TextInput 
              style={styles.input}
              autoCapitalize='words'
              placeholder='Chocolate Chip Cookies'
              value={itemName}
              onChangeText={setItemName}
          />

          <Text style={styles.label}>Description</Text>
          <TextInput 
              style={styles.inputMultiline}
              autoCapitalize='sentences'
              placeholder='A warm cookie with melted chocolate chips.'
              placeholderTextColor="#7A6A5A"
              multiline={true}
              value={description}
              onChangeText={setDescription}
          />

          <Text style={styles.label}>Price (USD)</Text>
          <TextInput 
              style={styles.input}
              placeholder='0.00'
              placeholderTextColor="#7A6A5A"
              keyboardType='numeric'
              value={price}
              onChangeText={setPrice}
          />

          <Text style={styles.label}>Hidden</Text>
          <Switch 
            value={isHidden} 
            onValueChange={setIsHidden} 
            trackColor={{false: 'gray', true: 'green'}} //for android
            ios_backgroundColor={'gray'} // for ios
          />

          {/* Item image */}
          <Pressable onPress={async () => setItemImageFile(await pickImage())} style={styles.button} >
              <Text style={styles.buttonText}>Choose Item Image</Text>
          </Pressable>
          {itemImageURL && !itemImageFile ? //if there is an existing URL and no new item has been chosen, display the image using the exisiting URL
            <Image src={itemImageURL} style={styles.image} />
            : itemImageFile && <Image source={{ uri: itemImageFile.uri }} style={styles.image}/>}

          <Text style={styles.sectionTitle}>Nutrition Label Data</Text>
          <Text style={styles.sectionSubtitle}>
            Enter amounts as numbers only for fat, carbs, and sugars (grams) and for cholesterol and sodium
            (milligrams); units are saved automatically.
          </Text>

          <Text style={styles.label}>Serving size</Text>
          <TextInput
            style={styles.input}
            placeholder='1 cookie (100 g)'
            placeholderTextColor="#7A6A5A"
            value={nutritionData.servingSize}
            onChangeText={(value) => setNutritionData((prev) => ({ ...prev, servingSize: value }))}
          />

          <Text style={styles.label}>Servings per recipe</Text>
          <TextInput
            style={styles.input}
            placeholder='10'
            placeholderTextColor="#7A6A5A"
            keyboardType='numeric'
            value={nutritionData.servingsPerRecipe}
            onChangeText={(value) => setNutritionData((prev) => ({ ...prev, servingsPerRecipe: value }))}
          />

          <Text style={styles.label}>Calories</Text>
          <TextInput
            style={styles.input}
            placeholder='578'
            placeholderTextColor="#7A6A5A"
            keyboardType='numeric'
            value={nutritionData.calories}
            onChangeText={(value) => setNutritionData((prev) => ({ ...prev, calories: value }))}
          />

          <NumericUnitField
            label="Total Fat"
            unit="g"
            placeholder="30.7"
            value={nutritionData.totalFat}
            onChange={(value) => setNutritionData((prev) => ({ ...prev, totalFat: value }))}
          />

          <NumericUnitField
            label="Saturated Fat"
            unit="g"
            placeholder="12.5"
            value={nutritionData.saturatedFat}
            onChange={(value) => setNutritionData((prev) => ({ ...prev, saturatedFat: value }))}
          />

          <NumericUnitField
            label="Trans Fat"
            unit="g"
            placeholder="0.4"
            value={nutritionData.transFat}
            onChange={(value) => setNutritionData((prev) => ({ ...prev, transFat: value }))}
          />

          <NumericUnitField
            label="Cholesterol"
            unit="mg"
            placeholder="48"
            value={nutritionData.cholesterol}
            onChange={(value) => setNutritionData((prev) => ({ ...prev, cholesterol: value }))}
          />

          <NumericUnitField
            label="Sodium"
            unit="mg"
            placeholder="350"
            value={nutritionData.sodium}
            onChange={(value) => setNutritionData((prev) => ({ ...prev, sodium: value }))}
          />

          <NumericUnitField
            label="Total Carbohydrates"
            unit="g"
            placeholder="70.3"
            value={nutritionData.totalCarbohydrates}
            onChange={(value) => setNutritionData((prev) => ({ ...prev, totalCarbohydrates: value }))}
          />

          <NumericUnitField
            label="Dietary Fiber"
            unit="g"
            placeholder="3.6"
            value={nutritionData.dietaryFiber}
            onChange={(value) => setNutritionData((prev) => ({ ...prev, dietaryFiber: value }))}
          />

          <NumericUnitField
            label="Total Sugars"
            unit="g"
            placeholder="42"
            value={nutritionData.totalSugars}
            onChange={(value) => setNutritionData((prev) => ({ ...prev, totalSugars: value }))}
          />

          <NumericUnitField
            label="Added Sugars"
            unit="g"
            placeholder="40"
            value={nutritionData.addedSugars}
            onChange={(value) => setNutritionData((prev) => ({ ...prev, addedSugars: value }))}
          />

          {/* submit button */}
          <Pressable onPress={openUploadConfirm} style={styles.button} >
              <Text style={styles.buttonText}>Submit Item</Text>
          </Pressable>

          {/* clear button */}
          <Pressable onPress={openClearConfirm} style={styles.button} >
              <Text style={styles.buttonText}>Clear Item</Text>
          </Pressable>
      </View>
    </ScrollView>

    <Modal
      transparent
      visible={uploadConfirmVisible}
      animationType="fade"
      onRequestClose={() => setUploadConfirmVisible(false)}
    >
      <Pressable
        style={styles.modalOverlay}
        onPress={() => setUploadConfirmVisible(false)}
      >
        <Pressable style={styles.modalCard} onPress={(e) => e.stopPropagation()}>
          <Text style={styles.modalTitle}>Confirm</Text>
          <Text style={styles.modalBody}>
            Are you sure you want to upload this item?
          </Text>
          <View style={styles.modalActionsRow}>
            <Pressable
              style={({ pressed }) => [
                styles.modalBtnOutline,
                pressed && { opacity: 0.85 },
              ]}
              onPress={() => setUploadConfirmVisible(false)}
            >
              <Text style={styles.modalBtnOutlineText}>Cancel</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                styles.modalBtnPrimary,
                pressed && { opacity: 0.9 },
              ]}
              onPress={() => {
                setUploadConfirmVisible(false);
                void handleItemUpload();
              }}
            >
              <Text style={styles.modalBtnPrimaryText}>Upload Item</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>

    <Modal
      transparent
      visible={clearConfirmVisible}
      animationType="fade"
      onRequestClose={() => setClearConfirmVisible(false)}
    >
      <Pressable
        style={styles.modalOverlay}
        onPress={() => setClearConfirmVisible(false)}
      >
        <Pressable style={styles.modalCard} onPress={(e) => e.stopPropagation()}>
          <Text style={styles.modalTitle}>Confirm</Text>
          <Text style={styles.modalBody}>
            Are you sure you want to clear this item? This will reset the form.
          </Text>
          <View style={styles.modalActionsRow}>
            <Pressable
              style={({ pressed }) => [
                styles.modalBtnOutline,
                pressed && { opacity: 0.85 },
              ]}
              onPress={() => setClearConfirmVisible(false)}
            >
              <Text style={styles.modalBtnOutlineText}>Cancel</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                styles.modalBtnDanger,
                pressed && { opacity: 0.9 },
              ]}
              onPress={() => {
                setClearConfirmVisible(false);
                clearItem();
              }}
            >
              <Text style={styles.modalBtnPrimaryText}>Clear Item</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>

    <Modal
      transparent
      visible={successModalVisible}
      animationType="fade"
      onRequestClose={dismissSuccessModal}
    >
      <Pressable style={styles.modalOverlay} onPress={dismissSuccessModal}>
        <Pressable style={styles.modalCard} onPress={(e) => e.stopPropagation()}>
          <Text style={styles.modalTitle}>Upload success!</Text>
          <Text style={styles.modalBody}>{successModalBody}</Text>
          <Pressable
            style={({ pressed }) => [
              styles.modalBtnPrimarySingle,
              pressed && { opacity: 0.9 },
            ]}
            onPress={dismissSuccessModal}
          >
            <Text style={styles.modalBtnPrimaryText}>Dismiss</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
    </>
  )
}

const styles = StyleSheet.create({
  screen: {
    flexGrow: 1,
    backgroundColor: "#FFFFFF", // white
    justifyContent: "center",
    padding: 18,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  backButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    backgroundColor: "#F3E7D3",
  },
  topBarTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: "#3B2A1A",
  },
  topBarSpacer: {
    width: 36,
    height: 36,
  },

  card: {
    backgroundColor: "#F3E7D3", // beige
    borderRadius: 22,
    padding: 22,
    marginBottom: 'auto'
  },

  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#3B2A1A", // dark
    textAlign: "center",
  },

  subtitle: {
    fontSize: 13,
    color: "#5C4A3A",
    textAlign: "center",
    marginBottom: 18,
  },

  label: {
    color: "#3B2A1A",
    fontWeight: "600",
    marginTop: 10,
    marginBottom: 4,
    marginRight: 5,
  },

  input: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#D7C3A6",
  },
  inputMultiline: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#D7C3A6",
    height: 80
  },

  button: {
    backgroundColor: "#6B3F1D", // brown
    borderRadius: 14,
    paddingVertical: 14,
    marginVertical: 18,
    alignItems: "center",
  },

  buttonText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 16,
  },

  link: {
    textAlign: "center",
    marginTop: 14,
    color: "#6B3F1D",
    fontWeight: "700",
  },
  passwordRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#D7C3A6",
    height: 48,
  },

  passwordInput: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 0,
    fontSize: 16,
  },

  eyeButton: {
    paddingHorizontal: 12,
    height: "100%",
    justifyContent: "center",
  },

  image: {
    width: 100,
    height: 100,
    margin: 'auto'
  },
  sectionTitle: {
    marginTop: 8,
    color: "#3B2A1A",
    fontWeight: "800",
    fontSize: 18,
  },
  sectionSubtitle: {
    marginTop: 4,
    color: "#6D5A48",
    fontSize: 13,
    marginBottom: 8,
  },

  inputWithSuffix: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#D7C3A6",
    minHeight: 48,
  },
  inputWithSuffixField: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: "#3B2A1A",
  },
  inputSuffix: {
    paddingRight: 12,
    fontSize: 16,
    fontWeight: "700",
    color: "#6B3F1D",
  },

  switchContainer: {
    flexDirection: 'row',
    marginTop: 18,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(23,17,10,0.45)",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  modalCard: {
    backgroundColor: MODAL_COLORS.BEIGE,
    borderRadius: 20,
    padding: 20,
    borderWidth: 2,
    borderColor: "rgba(107,63,29,0.2)",
  },
  modalTitle: {
    color: MODAL_COLORS.DARK,
    fontSize: 22,
    fontWeight: "900",
    textAlign: "center",
  },
  modalBody: {
    marginTop: 10,
    color: "rgba(59,42,26,0.86)",
    textAlign: "center",
    fontSize: 15,
    lineHeight: 21,
    fontWeight: "600",
  },
  modalActionsRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 18,
  },
  modalBtnOutline: {
    flex: 1,
    backgroundColor: MODAL_COLORS.WHITE,
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(107,63,29,0.25)",
  },
  modalBtnOutlineText: {
    color: MODAL_COLORS.BROWN,
    fontWeight: "900",
    fontSize: 15,
  },
  modalBtnPrimary: {
    flex: 1,
    backgroundColor: MODAL_COLORS.BROWN,
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: "center",
  },
  modalBtnDanger: {
    flex: 1,
    backgroundColor: "#CC4B37",
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: "center",
  },
  modalBtnPrimaryText: {
    color: MODAL_COLORS.WHITE,
    fontSize: 16,
    fontWeight: "900",
  },
  modalBtnPrimarySingle: {
    marginTop: 18,
    width: "100%",
    backgroundColor: MODAL_COLORS.BROWN,
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: "center",
  },

});