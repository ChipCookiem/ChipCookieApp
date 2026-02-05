import { View, Text, TextInput, StyleSheet, Pressable } from 'react-native'
import React, {useState} from 'react'
import { useRouter } from 'expo-router'
import {supabase} from '../lib/supabase'
import {Alert} from 'react-native'
import { Ionicons } from '@expo/vector-icons'


export default function signin() {
  const router = useRouter();
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)


  async function handleSignin() {
    if (!email.trim() || !password) {
      Alert.alert('Email and password are required.')
      return
    }
  
  const {error} = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password, 
  })

  if (error) {
    Alert.alert("Sign in failed", error.message)
    return
  }

  router.replace('/tabs/menu')
  }

  return (
    <View style={{margin: "auto"}}>
      <Text>Email</Text>
      <TextInput
       style={styles.textInput}
       value = {email}
       onChangeText = {setEmail}
       autoCapitalize = "none"
       keyboardType = "email-address">
      
       </TextInput>
      <Text>Password</Text>
    <View style = {styles.passwordContainer}>
      <TextInput 
        secureTextEntry={!showPassword} 
        style={styles.passwordInput}
        value = {password}
        onChangeText = {setPassword}

        />

<Pressable
    onPress={() => setShowPassword(prev => !prev)}
    style={styles.eyeButton}
    hitSlop={10}
  >
    <Ionicons
      name={showPassword ? 'eye-off' : 'eye'}
      size={20}
      color="gray"
    />
    
  </Pressable>
  </View>

      <Pressable onPress={handleSignin} style = {styles.button}>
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
  },
  eyeButton: {
    height: '100%',
    paddingHorizontal: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  passwordInput: {
    flex: 1,
    height: '100%',
    paddingHorizontal: 8,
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
  
});