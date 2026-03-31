import { ImageBackground } from "react-native";
import React from "react";
import { useLocalSearchParams } from "expo-router";

export default function FullScreenImage() {
  const { uri }: { uri: string } = useLocalSearchParams();

  return (
    <ImageBackground
      source={{ uri }}
      style={{ flex: 1 }}
      resizeMode="contain"
    />
  )
}