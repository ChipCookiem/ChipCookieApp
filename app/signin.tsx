import { View, Text } from 'react-native'
import React from 'react'
import { Link } from 'expo-router'

export default function signin() {
  return (
    <View style={{margin: "auto"}}>
      <Text>Welcome to the sign in page</Text>
      <Link href={'/home'}>Press here to Sign in</Link>
    </View>
  )
}