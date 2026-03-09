import { ImageBackground, View, Text } from 'react-native'
import React from 'react'
import { useLocalSearchParams } from 'expo-router'

export default function fullScreenImage() {
  const { uri }: {uri: string} = useLocalSearchParams();

  return (
    <ImageBackground 
      source={{uri: uri}} 
      style={{flex: 1}} 
      resizeMode="contain"
    />
  )
}