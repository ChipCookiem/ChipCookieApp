import { getPublicURL, pickImage, uploadImage } from '@/lib/image-upload';
import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MenuItem, useAdminContext } from '../../../../context/adminContext';

export default function CreateItem() {
  const insets = useSafeAreaInsets();
  const [itemName, setItemName] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [price, setPrice] = useState<string>("");
  const [itemImageFile, setItemImageFile] = useState<ImagePicker.ImagePickerAsset>();
  const [nutritionLabelFile, setNuritionLabelFile] = useState<ImagePicker.ImagePickerAsset>();
  const [itemImageURL, setItemImageURL] = useState<string>("");
  const [nutritionLabelURL, setNuritionLabelURL] = useState<string>("");
  const [isHidden, setIsHidden] = useState<boolean>(false);
  const { items } = useAdminContext();
  const { id } = useLocalSearchParams(); //load existing ID 

  const loadExistingItem = () => {    
    const item: MenuItem = items.find((i: MenuItem) => i.id === Number(id));
    
    setItemName(item.name);
    setDescription(item.description);
    formatPrice(`${item.price}`);
    setIsHidden(!item.is_active);
    setItemImageURL(item.item_image_url);
    setNuritionLabelURL(item.nutrition_label_url);
  }

  const formatPrice = (price: string) => {
    const formattedPrice = Number(price).toPrecision(3);
    setPrice(`${formattedPrice}`);
  }

  //upon rendering the view, load input fields with menu item data based on the menu item ID passed in 
  useEffect(() => {
    if (!id) return; 
    loadExistingItem();
  }, []);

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

    //if the item is being created rather than edited (no existing ID is present), check for missing image files
    if (id && (!itemImageURL || !nutritionLabelURL)) {
      Alert.alert("Missing fields", "One or more images are missing");
      return;
    };

    //check price is a number
     if (Number.isNaN(price)) {
      Alert.alert("Price error", "Price should be a number");
      return;
    }

    // Define image file names
    const now = Date.now()
    const itemImageName = `${now}.png`;
    const nutritionLabelName = `${now}-nutrition-label.png`;
    
    //if an existing item has not been loaded (item is being created, not edited)...
    //upload the images and then insert the data. 
    if (!id) {
      if (!itemImageFile || !nutritionLabelFile) {
        Alert.alert("Missing fields", "One or more images are missing");
        return;
      }
      await uploadImage("menu_items", itemImageName, itemImageFile);
      await uploadImage("nutrition_labels", nutritionLabelName, nutritionLabelFile);

      const itemImageURL = getPublicURL("menu_items", itemImageName);
      const nutritionLabelURL = getPublicURL("nutrition_labels", nutritionLabelName);

      // Insert the image URL and other data into the database table
      const { data: insertData, error: insertError } = await supabase
        .from('menu_items') 
        .insert([
          { 
            name: itemName, 
            description: description, 
            price: price,
            item_image_url: itemImageURL,
            nutrition_label_url: nutritionLabelURL,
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
    let newNutritionLabelURL;
    let newItemImageURL;
    if (itemImageFile) {
      const itemImageNameInStorage = itemImageURL?.split('/').at(-1);
      await supabase.storage.from('images').remove([`menu_items/${itemImageNameInStorage}`]);

      //upload item image
      await uploadImage("menu_items", itemImageName, itemImageFile);
      newItemImageURL = getPublicURL("menu_items", itemImageName);
    }
    if (nutritionLabelFile) {
      const nutritionLabelNameInStorage = nutritionLabelURL?.split('/').at(-1);
      await supabase.storage.from('images').remove([`nutrition_labels/${nutritionLabelNameInStorage}`]);

      //upload nutrition label
      await uploadImage("nutrition_labels", nutritionLabelName, nutritionLabelFile);
      newNutritionLabelURL = getPublicURL("nutrition_labels", nutritionLabelName);
    }
  
    //step 2: update the item information in the DB
    const { data: updateData, error: updateError } = await supabase
      .from('menu_items')
      .update([
        {
          name: itemName, 
          description: description, 
          price: price,
          item_image_url: newItemImageURL,
          nutrition_label_url: newNutritionLabelURL,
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
    setNuritionLabelFile(undefined);
    setIsHidden(false);
    setItemImageURL("");
    setNuritionLabelURL("");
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
              testID='name'
              style={styles.input}
              autoCapitalize='words'
              placeholder='Chocolate Chip Cookies'
              value={itemName}
              onChangeText={setItemName}
          />

          <Text style={styles.label}>Description</Text>
          <TextInput 
              testID='description'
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
              testID='price'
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
          <Pressable onPress={async () => setItemImageFile(await pickImage())} style={styles.button} testID='item-image' >
              <Text style={styles.buttonText}>Choose Item Image</Text>
          </Pressable>
          {itemImageURL && !itemImageFile ? //if there is an existing URL and no new item has been chosen, display the image using the exisiting URL
            <Image src={itemImageURL} style={styles.image} />
            : itemImageFile && <Image source={{ uri: itemImageFile.uri }} style={styles.image}/>}

          {/* nutrition label */}
          <Pressable onPress={async () => setNuritionLabelFile(await pickImage())} style={styles.button} testID='nutrition-label' >
              <Text style={styles.buttonText}>Choose Nutrition Label</Text>
          </Pressable>
          {nutritionLabelURL && !nutritionLabelFile ? //if there is an existing URL and no new nutrition label has been chosen, display the lebl using the exisiting URL
            <Image src={nutritionLabelURL} style={styles.image} />
            : nutritionLabelFile && <Image source={{ uri: nutritionLabelFile.uri }} style={styles.image} />}

          {/* submit button */}
          <Pressable onPress={confirmUpload} style={styles.button} testID='submit' >
              <Text style={styles.buttonText}>Submit Item</Text>
          </Pressable>

          {/* clear button */}
          <Pressable onPress={confirmClear} style={styles.button} testID='clear' >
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

  switchContainer: {
    flexDirection: 'row',
    marginTop: 18,
  }

});