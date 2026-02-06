import { View, StyleSheet, Button } from 'react-native'
import React from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'expo-router'

export default function settings() {
  const router = useRouter();

  return (
    <View> 
      <Button title="Sign out" onPress={() => {
        supabase.auth.signOut(); 
        router.dismissAll()
        }} />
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