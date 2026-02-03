import { View, Text } from 'react-native'
import React from 'react'
import { Link } from 'expo-router'

export default function signup() {
  return (
    <View style={{margin: "auto"}}>
      <Text>welcome to the sign up page</Text>
      <Link href={'/home'}>Press here to Sign up</Link>
    </View>
  )
}