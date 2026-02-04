import { View, Text, Button } from 'react-native'
import React from 'react'
import { Tabs, useRouter } from 'expo-router'

export default function TabLayout() {
  const router = useRouter();

  return (
    <Tabs>
      <Tabs.Screen name='menu' options={{title: "Menu"}} />
      <Tabs.Screen name='orderHistory' options={{title: "Order History"}} />
    </Tabs>
  )
}