import React from 'react'
import { Stack } from 'expo-router'

export default function MenuTabLayout() {
  return (
    <Stack>
      <Stack.Screen name='index' options={{headerShown: false}} />
      <Stack.Screen name='itemDetails' options={{headerBackButtonDisplayMode: 'generic', headerTransparent: true, headerTitle: ""}} />
      <Stack.Screen name='fullScreenImage' options={{animation: 'fade', headerBackTitle: "Back", headerTitle: ""}} />
    </Stack>
  )
}