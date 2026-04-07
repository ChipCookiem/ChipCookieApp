import { getPublicURL, pickImage, uploadImage } from '@/lib/image-upload';
import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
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

export default function CreateItem() {
  const insets = useSafeAreaInsets();
  const [itemName, setItemName] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [price, setPrice] = useState<string>("");
  const [itemImageFile, setItemImageFile] = useState<ImagePicker.ImagePickerAsset>();
  const [itemImageURL, setItemImageURL] = useState<string>("");
  const [nutritionData, setNutritionData] = useState<NutritionFormState>(initialNutritionState);
  const [isHidden, setIsHidden] = useState<boolean>(false);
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
      totalFat: `${existingNutrition.total_fat ?? ""}`,
      saturatedFat: `${existingNutrition.saturated_fat ?? ""}`,
      transFat: `${existingNutrition.trans_fat ?? ""}`,
      cholesterol: `${existingNutrition.cholesterol ?? ""}`,
      sodium: `${existingNutrition.sodium ?? ""}`,
      totalCarbohydrates: `${existingNutrition.total_carbohydrates ?? ""}`,
      dietaryFiber: `${existingNutrition.dietary_fiber ?? ""}`,
      totalSugars: `${existingNutrition.total_sugars ?? ""}`,
      addedSugars: `${existingNutrition.added_sugars ?? ""}`,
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

  async function confirmUpload() {
    Alert.alert("Confirm", "Are you sure you want to upload this item?", [
      {
        text: "Cancel",
        style: "cancel"
      },
      {
        text: "Upload Item",
        onPress: async () => await handleItemUpload()
      }
    ])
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
      total_fat: nutritionData.totalFat || null,
      saturated_fat: nutritionData.saturatedFat || null,
      trans_fat: nutritionData.transFat || null,
      cholesterol: nutritionData.cholesterol || null,
      sodium: nutritionData.sodium || null,
      total_carbohydrates: nutritionData.totalCarbohydrates || null,
      dietary_fiber: nutritionData.dietaryFiber || null,
      total_sugars: nutritionData.totalSugars || null,
      added_sugars: nutritionData.addedSugars || null,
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
          console.error('Database insert error:', insertError);
      } else {
          Alert.alert("Upload success!", `${itemName} has been sucessfully created.`);
          clearItem();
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
      console.error('Database insert error:', updateError);
    } else {
      Alert.alert("Upload success!", `${itemName} has been sucessfully updated.`, [{text: "Dismiss", onPress: () => router.back()}]);
    }
  }

  const confirmClear = () => {
    Alert.alert("Confirm", "Are you sure you want to clear this item?", [ 
      // alert buttons
      {
        text: "Cancel",
        style: 'cancel'
      },
      {
        text: "Clear Item",
        style: 'destructive',
        onPress: () => clearItem()
      },
    ]);
  }

  const clearItem = () => {
    setItemName("");
    setDescription("");
    setPrice("");
    setItemImageFile(undefined);
    setIsHidden(false);
    setItemImageURL("");
    setNutritionData(initialNutritionState);
  }

  return (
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
            Fill this form to generate the in-app nutrition label card.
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

          <Text style={styles.label}>Total Fat</Text>
          <TextInput
            style={styles.input}
            placeholder='30.7 g'
            placeholderTextColor="#7A6A5A"
            value={nutritionData.totalFat}
            onChangeText={(value) => setNutritionData((prev) => ({ ...prev, totalFat: value }))}
          />

          <Text style={styles.label}>Saturated Fat</Text>
          <TextInput
            style={styles.input}
            placeholder='12.5 g'
            placeholderTextColor="#7A6A5A"
            value={nutritionData.saturatedFat}
            onChangeText={(value) => setNutritionData((prev) => ({ ...prev, saturatedFat: value }))}
          />

          <Text style={styles.label}>Trans Fat</Text>
          <TextInput
            style={styles.input}
            placeholder='0.4 g'
            placeholderTextColor="#7A6A5A"
            value={nutritionData.transFat}
            onChangeText={(value) => setNutritionData((prev) => ({ ...prev, transFat: value }))}
          />

          <Text style={styles.label}>Cholesterol</Text>
          <TextInput
            style={styles.input}
            placeholder='48 mg'
            placeholderTextColor="#7A6A5A"
            value={nutritionData.cholesterol}
            onChangeText={(value) => setNutritionData((prev) => ({ ...prev, cholesterol: value }))}
          />

          <Text style={styles.label}>Sodium</Text>
          <TextInput
            style={styles.input}
            placeholder='350 mg'
            placeholderTextColor="#7A6A5A"
            value={nutritionData.sodium}
            onChangeText={(value) => setNutritionData((prev) => ({ ...prev, sodium: value }))}
          />

          <Text style={styles.label}>Total Carbohydrates</Text>
          <TextInput
            style={styles.input}
            placeholder='70.3 g'
            placeholderTextColor="#7A6A5A"
            value={nutritionData.totalCarbohydrates}
            onChangeText={(value) => setNutritionData((prev) => ({ ...prev, totalCarbohydrates: value }))}
          />

          <Text style={styles.label}>Dietary Fiber</Text>
          <TextInput
            style={styles.input}
            placeholder='3.6 g'
            placeholderTextColor="#7A6A5A"
            value={nutritionData.dietaryFiber}
            onChangeText={(value) => setNutritionData((prev) => ({ ...prev, dietaryFiber: value }))}
          />

          <Text style={styles.label}>Total Sugars</Text>
          <TextInput
            style={styles.input}
            placeholder='42 g'
            placeholderTextColor="#7A6A5A"
            value={nutritionData.totalSugars}
            onChangeText={(value) => setNutritionData((prev) => ({ ...prev, totalSugars: value }))}
          />

          <Text style={styles.label}>Added Sugars</Text>
          <TextInput
            style={styles.input}
            placeholder='40 g'
            placeholderTextColor="#7A6A5A"
            value={nutritionData.addedSugars}
            onChangeText={(value) => setNutritionData((prev) => ({ ...prev, addedSugars: value }))}
          />

          {/* submit button */}
          <Pressable onPress={confirmUpload} style={styles.button} >
              <Text style={styles.buttonText}>Submit Item</Text>
          </Pressable>

          {/* clear button */}
          <Pressable onPress={confirmClear} style={styles.button} >
              <Text style={styles.buttonText}>Clear Item</Text>
          </Pressable>
      </View>
    </ScrollView>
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

  switchContainer: {
    flexDirection: 'row',
    marginTop: 18,
  }

});