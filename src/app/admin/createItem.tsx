import { View, Text, Alert, TextInput, Image, StyleSheet, Pressable, ScrollView, Switch } from 'react-native'
import React, { useState } from 'react'
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '@/lib/supabase';
import { getPublicURL, uploadImage } from '@/lib/image-upload';

export default function CreateItem() {
  const [itemName, setItemName] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [price, setPrice] = useState<string>("");
  const [itemImage, setItemImage] = useState<ImagePicker.ImagePickerAsset>();
  const [nutritionLabel, setNuritionLabel] = useState<ImagePicker.ImagePickerAsset>();
  const [isHidden, setIsHidden] = useState(false);
  
  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissionResult.granted) {
        Alert.alert('Permission required', 'Permission to access the media library is required.');
        return undefined;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1,
        base64: true
    });

    if (!result.canceled) {
        return result.assets[0];
    }
    return undefined;
  };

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
    if (!itemName || !description || !price || !itemImage || !nutritionLabel) {
      Alert.alert("Missing fields", "One or more fields are missing data");
      return;
    }

    // Define image file names
    const itemImageName = `item-${Date.now()}.png`;
    const nutritionLabelName = `nutrition-${Date.now()}.png`;
    
    // Upload the image to Supabase Storage
    await uploadImage("menu_items", itemImageName, itemImage);
    await uploadImage("nutrition_labels", nutritionLabelName, nutritionLabel);

    // Retrieve the public URL of the uploaded image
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
        console.log('Successfully uploaded image and data!');
        clearItem();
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
    setItemImage(undefined);
    setNuritionLabel(undefined);
    setIsHidden(false);
  }

  return (
    <ScrollView contentContainerStyle={styles.screen}>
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

          <Text style={styles.label}>Price</Text>
          <TextInput 
              style={styles.input}
              autoCapitalize='sentences'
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
          <Pressable onPress={async () => setItemImage(await pickImage())} style={styles.button} >
              <Text style={styles.buttonText}>Choose Item Image</Text>
          </Pressable>
          {itemImage && <Image source={{ uri: itemImage.uri }} style={styles.image}/>}

          {/* nutrition label */}
          <Pressable onPress={async () => setNuritionLabel(await pickImage())} style={styles.button} >
              <Text style={styles.buttonText}>Choose Nutrition Label</Text>
          </Pressable>
          {nutritionLabel && <Image source={{ uri: nutritionLabel.uri }} style={styles.image} />}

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
    marginTop: 18,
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