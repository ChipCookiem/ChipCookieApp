import React from 'react'
import { Stack } from 'expo-router'

export default function MenuTabLayout() {
  return (
    <Stack>
      <Stack.Screen name='index' options={{headerShown: false}} />
      <Stack.Screen name='itemDetails' options={{headerShown: false}} />
      <Stack.Screen name='fullScreenImage' options={{animation: 'fade', headerShown: false}} />
    </Stack>
  )
}