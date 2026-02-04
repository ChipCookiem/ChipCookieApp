import { View, Text, TextInput, StyleSheet, Alert, Pressable } from 'react-native'
import React, {useState} from 'react'
import { Link, useRouter } from 'expo-router'
import { supabase } from '../lib/supabase'

export default function signup() {
  const router = useRouter()
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  async function handleSignUp() {
    if (!firstName || !lastName) {
      Alert.alert("First and last name are required.")
      return
    }

    if (!email || !password) {
      Alert.alert("Email and password are required.")
      return
    }
  
  const { error } = await supabase.auth.signUp({
    email: email.trim(),
    password, 
    options: {
      data: { firstName, lastName },
    },
  })
  if (error) {
    Alert.alert('Sign up failed', error.message)
    return
  }

  router.replace('/tabs/menu')
}

  return (
    
    <View style={{margin: "auto"}}>
      <Text>First name</Text>
      <TextInput style={styles.textInput}
      value = {firstName}
      onChangeText = {setFirstName}
      autoCapitalize='words'
      />
      <Text>Last Name</Text>
      <TextInput style={styles.textInput}
      value = {lastName}
      onChangeText = {setLastName}
      autoCapitalize='words'
      />

      <Text>Email</Text>
      <TextInput style={styles.textInput}
      value = {email}
      onChangeText = {setEmail}
      autoCapitalize = "none"
      keyboardType = "email-address"
      
      />

      <Text>Password</Text>
      <TextInput style={styles.textInput}
      value = {password}
      onChangeText = {setPassword}
      secureTextEntry={true}
      />

      <Pressable onPress={handleSignUp}>
        <Text style={styles.button}>Sign up</Text>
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