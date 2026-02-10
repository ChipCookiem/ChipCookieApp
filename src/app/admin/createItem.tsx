import { View, Text, Alert, Button, TextInput } from 'react-native'
import React, { useState } from 'react'
import * as ImagePicker from 'expo-image-picker';

export default function CreateItem() {
    const [image, setImage] = useState<string | null>(null);
    const pickImage = async () => {
        const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permissionResult.granted) {
            Alert.alert('Permission required', 'Permission to access the media library is required.');
            return;
        }

        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: false,
            aspect: [4, 3],
            quality: 1,
        });

        console.log(result);

        if (!result.canceled) {
            setImage(result.assets[0].uri);
        }
    };

  return (
    <View>
        <Text>Item Title</Text>
        <TextInput 
            autoCapitalize='sentences'
            placeholder='Chocolate Chip Cookies'
        />
        <Text>Item Description</Text>
        <TextInput 
            autoCapitalize='sentences'
            placeholder='A warm cookie with melted chocolate chips.'
            multiline={true}
        />
        <Text>Item Image</Text>
        <Button title="Pick an image from camera roll" onPress={pickImage} />
        {image && <Image source={{ uri: image }} style={styles.image} />}
        <Text>Item Image</Text>
    </View>
  )
}