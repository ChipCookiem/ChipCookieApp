import { Ionicons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import React, { useState } from 'react'
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { supabase } from '../../lib/supabase'



export default function signup() {
  const router = useRouter()
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  async function handleSignUp() {

    if (!firstName.trim() && !lastName.trim() && !password && !email) {
      Alert.alert("All fields are required")
      return
    }

    if (!firstName.trim() || !lastName.trim()) {
      Alert.alert("First and last name are required.")
      return
    }
<<<<<<< Updated upstream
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
=======

    router.replace({pathname: '/verifyEmail', params: {email: email}});
    //router.replace('/(tabs)')
>>>>>>> Stashed changes
  }

  router.replace('/(tabs)')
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
      <View style={styles.passwordContainer}>
        <TextInput style={styles.passwordInput}
          value = {password}
          onChangeText = {setPassword}
          secureTextEntry={!showPassword}
      />
      <Pressable
        onPress= {() => setShowPassword(prev => !prev)}
        style = {styles.eyeButton}
        hitSlop={10}
        >
          <Ionicons
            name ={showPassword ? 'eye' : 'eye-off'}
            size = {20}
            color = {"gray"}
            />
        </Pressable>
      </View>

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
  },

  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: 'gray',
    borderWidth: 1,
    marginBottom: 10,
    width: 200,
    height: 30,
  },
  
  passwordInput: {
    flex: 1,
    height: '100%',
    paddingHorizontal: 8,
  },
  
  eyeButton: {
    height: '100%',
    paddingHorizontal: 8,
    justifyContent: 'center',
    alignItems: 'center',
  }
  }
);