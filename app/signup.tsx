import { View, Text, TextInput, StyleSheet } from 'react-native'
import React from 'react'
import { Link } from 'expo-router'

export default function signup() {
  return (
    <View style={{margin: "auto"}}>
      <Text>First name</Text>
      <TextInput style={styles.textInput}></TextInput>
      <Text>Last Name</Text>
      <TextInput style={styles.textInput}></TextInput>

      <Text>Email</Text>
      <TextInput secureTextEntry={true} style={styles.textInput}></TextInput>
      <Text>Password</Text>
      <TextInput style={styles.textInput}></TextInput>

      <Link href={'/tabs/menu'} style={styles.button}>Sign up</Link>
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