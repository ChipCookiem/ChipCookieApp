import { decode } from 'base64-arraybuffer';
import { supabase } from './supabase';
import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';

export type Folder = "nutrition_labels" | "menu_items";

export const getPublicURL = (folder: Folder, imageName: string) => {
        const { data: publicUrlData } = supabase.storage
        .from('images')
        .getPublicUrl(`${folder}/${imageName}`);
        
        const itemImageUrl = publicUrlData.publicUrl;
        return itemImageUrl;
    }

export const uploadImage = async (folder: Folder, imageName: string, imageFile: ImagePicker.ImagePickerAsset) => {
    const { data: uploadData, error: uploadError } = await supabase.storage
    .from('images') 
    .upload(`${folder}/${imageName}`, decode(imageFile.base64!), { 
        cacheControl: '3600',
        contentType: 'image/png',
        upsert: false
    });

    if (uploadError) {
        console.error('Upload error:', uploadError);
    }
}

export const pickImage = async () => {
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