import { View, Text, TextInput, StyleSheet, Pressable } from 'react-native'
import React from 'react'
import { useRouter } from 'expo-router'

export default function signin() {
  const router = useRouter();

  return (
    <View style={{margin: "auto"}}>
      <Text>Email</Text>
      <TextInput style={styles.textInput}></TextInput>
      <Text>Password</Text>
      <TextInput secureTextEntry={true} style={styles.textInput}></TextInput>

      <Pressable onPress={() => router.replace('/tabs/menu')} style={styles.button}>
        <Text>Sign In</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  textInput: {
    borderColor: 'gray',
    borderWidth: 1,
    marginBottom: 10,
    width: 200,
    height: 30
  },
  button: {
    borderRadius: 10,
    backgroundColor: 'gray',
    padding: 20,
    margin: 10,
    textAlign: 'center'
  }
});