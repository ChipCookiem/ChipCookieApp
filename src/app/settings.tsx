import { View, Text, TextInput, Alert, StyleSheet, Button } from 'react-native'
import React, {useState} from 'react'
import { supabase } from '@/lib/supabase'

export default function settings() {
  const [firstName, setFirstName] = useState('')
    const [lastName, setLastName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')

    async function handleChange() {
      if (!firstName || !lastName) {
        Alert.alert("First and last name are required.")
        return
      }
      
      if (!email || !password) {
        Alert.alert("Email and password are required.")
        return
      }
    }

  return (
    <View> 
      <Text>Change user information</Text>
      <Text>First name</Text>
        <TextInput style={styles.textInput} //refector this into a reusable component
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

        <Button title="Sign out" onPress={() => supabase.auth.signOut()} />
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
});