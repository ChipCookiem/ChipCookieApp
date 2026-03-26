import { View, Text, Pressable, TouchableWithoutFeedback } from 'react-native'
import React from 'react'
import { router, Stack } from 'expo-router'
import { MaterialCommunityIcons } from '@expo/vector-icons'

export default function MenuEditorLayout() {
  return (
    <Stack screenOptions={{headerShown: true}}>
      <Stack.Screen name='index' options={{
        headerTitle: "Menu Editor",
        
        //create item button in header:
        //responsible for navigating to create-item screen 
        headerRight: () => (
            <Pressable onPress={() => router.push("/admin/tabs/menu-editor/create-item")}>
              <MaterialCommunityIcons name="plus" size={24} style={{paddingLeft: 6}}/>
            </Pressable>
          ),
        }}/>
      <Stack.Screen name='create-item' options={{headerBackButtonDisplayMode: 'minimal', headerShown: false}}/>
    </Stack>
  )
}