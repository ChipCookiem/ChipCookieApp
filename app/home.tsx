import { View, Text, Button } from 'react-native'
import React from 'react'
import { useRouter } from 'expo-router'

export default function home() {
  const router = useRouter();

  return (
    <View style={{margin: 'auto'}}>
      <Text>home</Text>
      <Button title='logout' onPress={() => router.dismissAll()} />
    </View>
  )
}