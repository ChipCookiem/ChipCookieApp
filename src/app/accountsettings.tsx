import { supabase } from "@/lib/supabase";
import { router } from "expo-router";
import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

export default function Account_Settings() {

    
    const [currentemail, setcurrentEmail] = useState("");
    const [newEmail, setnewEmail] = useState("");
    const [password, setPassword] = useState("");
    const [newPassword, setnewPassword] = useState("")
    const [confirmnewPassword, setconfirmnewPassword] = useState("");
    const [isChangingEmail, setIsChangingEmail] = useState(false);
    const [isChangingPassword, setIsChangingPassword] = useState(false);
    
   
    async function handlenewEmail() {
        setIsChangingEmail(true);

        const {error} =await supabase.auth.updateUser({
            email: newEmail.trim(),
        })

    if (error) {
          Alert.alert("Your email was not updated. Please try again later.", error.message);
          return;
        }


         router.replace({pathname: '/verifyEmail', params: {email: newEmail}
        });
        setIsChangingEmail(false);
    }



    async function handlenewPassword() {
        setIsChangingPassword(true);

        const {error} =await supabase.auth.updateUser({
            password: newPassword.trim(),
    });

    if (error) {
          Alert.alert("Your password was not updated. Please try again later.", error.message);
          return;
        }
    if(!password || !newPassword || !confirmnewPassword){
        Alert.alert("Please fill in all boxes")
    }

    if(newPassword !== confirmnewPassword){
        Alert.alert("Passwords do not match")
    }

         Alert.alert("Password changed!");

        setIsChangingPassword(false);
    };



    return(
    <View style={styles.view}>
      <View style={styles.card}>
      <Text style={styles.title}>Account Settings</Text>
      <Text style={styles.subtext}>Change your email or password below!</Text>
    </View>
       

       <View style={styles.card}>
         <Text style={styles.subtext}>Change your email below</Text>
             <Text style={styles.label}>Current email</Text>
        <TextInput
          style={styles.input}
          placeholder="johnsmith@gmail.com"
          placeholderTextColor="#7A6A5A"
          value={currentemail}
          onChangeText={setcurrentEmail}
        />
        
        <Text style={styles.label}>New email</Text>
        <TextInput
          style={styles.input}
          placeholder="johnsmith@gmail.com"
          placeholderTextColor="#7A6A5A"
          value={newEmail}
          onChangeText={setnewEmail}
        />

        <Pressable
                  style={({ pressed }) => [styles.button, pressed && { opacity: 0.85 }]}
                  onPress={handlenewEmail}
                >
                  <Text style={styles.label}>
                    { isChangingEmail ? "Changing..." : "Update"}
                  </Text>
                </Pressable>

       </View>
      

        <View style={styles.card}>
            <Text style={styles.subtext}>Change your password below</Text>
            <Text style={styles.label}>Current password</Text>
        <TextInput
          style={styles.input}
          placeholder="••••••••••••••••••••••"
          placeholderTextColor="#7A6A5A"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        
        <Text style={styles.label}>New password</Text>
        <TextInput
          style={styles.input}
          placeholder="••••••••••••••••••••••"
          placeholderTextColor="#7A6A5A"
          value={newPassword}
          onChangeText={setnewPassword}
          secureTextEntry
        />


        <Text style={styles.label}>Confirm new password</Text>
        <TextInput
          style={styles.input}
          placeholder="••••••••••••••••••••••"
          placeholderTextColor="#7A6A5A"
          value={confirmnewPassword}
          onChangeText={setconfirmnewPassword}
          secureTextEntry
        />
         <Pressable
                  style={({ pressed }) => [styles.button, pressed && { opacity: 0.85 }]}
                  onPress={handlenewPassword}
                >
                  <Text style={styles.label}>
                    { isChangingPassword ? "Changing..." : "Update"}
                  </Text>
                </Pressable>


        
        </View> 

        <Text style={styles.subtext}>Fresh cookies. Fast pickup.{'\n'} ChipCookie.</Text>


        </View>
    );
}

const styles = StyleSheet.create({
  view: {
    backgroundColor: "#fff",
    alignItems: 'center',
    justifyContent: 'flex-start',
    flex: 1,
  },

    title: {
    alignItems: 'center',
    fontSize: 22,
    fontWeight: 700,
    textAlign: 'center',
  }, 

    card: {
    backgroundColor: "#EFEFEF",
    width: "85%",
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#D0D0D0",
    alignItems: "center",
    marginBottom: 30,
  },
 
  subtext: {
    alignItems: 'center',
    fontSize: 12,
    marginBottom: 10,
    textAlign: 'center',
    fontWeight: 700,
  },

  input: {
    width: 170,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#D7C3A6",
  },

  label: {
    color: "#3B2A1A",
    fontWeight: "600",
    marginTop: 10,
    marginBottom: 4,
  },

  button: {
    backgroundColor: "#D7C3A6",
    borderRadius: 10,
    paddingVertical: 5,
    marginTop: 18,
    alignItems: "center",
    paddingHorizontal: 20,
  },
})

