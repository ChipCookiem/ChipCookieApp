import { View, Text, TextInput, StyleSheet } from 'react-native'
import React from 'react'
import { Link } from 'expo-router'

export default function signin() {
  return (
    <View style={{margin: "auto"}}>
      <Text>Email</Text>
      <TextInput style={styles.textInput}></TextInput>
      <Text>Password</Text>
      <TextInput style={styles.textInput}></TextInput>

      <Link href={'/home'} style={styles.button}>Sign in</Link>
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