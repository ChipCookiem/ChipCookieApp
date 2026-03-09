import { supabase } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';



export default function Account_Settings() {

    
    const [currentemail, setcurrentEmail] = useState("");
    const [newEmail, setnewEmail] = useState("");
    const [password, setPassword] = useState("");
    const [newPassword, setnewPassword] = useState("")
    const [confirmnewPassword, setconfirmnewPassword] = useState("");
    const [showPassword, setShowPassword]=useState(false);
    const [isChangingEmail, setIsChangingEmail] = useState(false);
    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const meetsMinPasswordLength = newPassword.length >= 6;
    const hasUppercaseLetter = /[A-Z]/.test(newPassword);
    const hasSpecialCharacter = /[^A-Za-z0-9]/.test(newPassword);
    const meetsPasswordRequirements =meetsMinPasswordLength && hasUppercaseLetter && hasSpecialCharacter;
    const passwordsMatch = newPassword === confirmnewPassword && confirmnewPassword.length > 0;
    const emailMatch= currentemail === newEmail && newEmail.length > 0;
    
   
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

         if (!meetsPasswordRequirements) {
          Alert.alert(
            "Password requirements not met",
            "Use at least 6 characters, one uppercase letter, and one special character.",
          );
          return;
        }


         Alert.alert("Password changed!");

        setIsChangingPassword(false);
    };



    return(
      <ScrollView style={{flex: 1, backgroundColor: "#FFF"}}
            contentContainerStyle={{paddingBottom: 300, alignItems: 'center'}}
            keyboardShouldPersistTaps='handled'
            >
    <View style={{width: '100%', alignItems: 'center'}}>
      <View style={styles.card1}>
      <Text style={styles.title}>Account Settings</Text>
      <Text style={styles.subtext}>Change your email or password below!</Text>
    </View>
       

       <View style={styles.card}>
         <Text style={styles.subtext}>Change your email below</Text>
             <Text style={styles.label}>Current email</Text>
        <TextInput
          style={styles.emailInputBox}
          placeholder="johnsmith@gmail.com"
          placeholderTextColor="#7A6A5A"
          value={currentemail}
          onChangeText={setcurrentEmail}
        />
        
        <Text style={styles.label}>New email</Text>
        <TextInput
          style={styles.emailInputBox}
          placeholder="johnsmith@gmail.com"
          placeholderTextColor="#7A6A5A"
          value={newEmail}
          onChangeText={setnewEmail}
        />

        <View style={styles.requirementRow}>
              <Ionicons
              name={emailMatch ? "checkmark-circle" : "ellipse-outline"}
              size={16}
              color={emailMatch ? "#2F855A" : "#7A6A5A"}
             />
                <Text
                style={[
                  styles.requirementText,
                  emailMatch && styles.requirementTextMet,
                ]}
              >
                Emails match
              </Text>
        
    
             </View>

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
            <View style={styles.passwordBox}>
        <TextInput
          style={styles.input}
          placeholder="••••••••••••••••••••••"
          placeholderTextColor="#7A6A5A"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showCurrentPassword}
        />
        <Pressable
        onPress={() => setShowCurrentPassword((v) => !v)}
        style={styles.eyeButton}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel={showPassword ? "Hide password" : "Show password"}
        >

          <Ionicons
          name={showCurrentPassword ? "eye" : "eye-off"}
          size={20}
          color="#6B3F1D"
          />





    </Pressable>
        </View>

        <Text style={styles.label}>New password</Text>
        <View style={styles.passwordBox}>
        <TextInput
          style={styles.input}
          placeholder="••••••••••••••••••••••"
          placeholderTextColor="#7A6A5A"
          value={newPassword}
          onChangeText={setnewPassword}
          secureTextEntry={!showNewPassword}
        />
          <Pressable
        onPress={() => setShowNewPassword((v) => !v)}
        style={styles.eyeButton}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel={showPassword ? "Hide password" : "Show password"}
        >

          <Ionicons
          name={showNewPassword ? "eye" : "eye-off"}
          size={20}
          color="#6B3F1D"
          />
    </Pressable>
    </View>
     <View style={styles.requirementRow}>
              <Ionicons
                name={meetsMinPasswordLength ? "checkmark-circle" : "ellipse-outline"}
                size={16}
                color={meetsMinPasswordLength ? "#2F855A" : "#7A6A5A"}
              />
              <Text
                style={[
                  styles.requirementText,
                  meetsMinPasswordLength && styles.requirementTextMet,
                ]}
              >
                At least 6 characters
              </Text>
            </View>
            <View style={styles.requirementRow}>
              <Ionicons
                name={hasUppercaseLetter ? "checkmark-circle" : "ellipse-outline"}
                size={16}
                color={hasUppercaseLetter ? "#2F855A" : "#7A6A5A"}
              />
              <Text
                style={[
                  styles.requirementText,
                  hasUppercaseLetter && styles.requirementTextMet,
                ]}
              >
                At least one uppercase letter
              </Text>
            </View>
            <View style={styles.requirementRow}>
              <Ionicons
                name={hasSpecialCharacter ? "checkmark-circle" : "ellipse-outline"}
                size={16}
                color={hasSpecialCharacter ? "#2F855A" : "#7A6A5A"}
              />
              <Text
                style={[
                  styles.requirementText,
                  hasSpecialCharacter && styles.requirementTextMet,
                ]}
              >
                At least one special character
              </Text>
            </View>


        
        <Text style={styles.label}>Confirm new password</Text>
        <View style={styles.passwordBox}>
        <TextInput
          style={styles.input}
          placeholder="••••••••••••••••••••••"
          placeholderTextColor="#7A6A5A"
          value={confirmnewPassword}
          onChangeText={setconfirmnewPassword}
          secureTextEntry={!showConfirmPassword}
        />

         <Pressable
        onPress={() => setShowConfirmPassword((v) => !v)}
        style={styles.eyeButton}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel={showPassword ? "Hide password" : "Show password"}
        >

          <Ionicons
          name={showConfirmPassword ? "eye" : "eye-off"}
          size={20}
          color="#6B3F1D"
          />
    </Pressable>
    </View>

    <View style={styles.requirementRow}>
              <Ionicons
              name={passwordsMatch ? "checkmark-circle" : "ellipse-outline"}
              size={16}
              color={passwordsMatch ? "#2F855A" : "#7A6A5A"}
             />
                <Text
                style={[
                  styles.requirementText,
                  passwordsMatch && styles.requirementTextMet,
                ]}
              >
                Passwords match
              </Text>
        
    
             </View>

    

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
        </ScrollView>
    );
}

const styles = StyleSheet.create({
  view: {
    backgroundColor: "#FFF",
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
    backgroundColor: "#F3E7D3",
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
    flex: 1,
    color: '#000',
    paddingLeft: 12,
  },

  label: {
    color: "#3B2A1A",
    fontWeight: "600",
    marginTop: 10,
    marginBottom: 4,
  },

  button: {
    backgroundColor: "#6B3F1D",
    borderRadius: 10,
    paddingVertical: 5,
    marginTop: 18,
    alignItems: "center",
    paddingHorizontal: 20,
  },

  eyeButton: {
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },

  passwordBox:{
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: "#FFFFFF",
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "#D7C3A6",
    width: 220,
  },

  emailInputBox: {
    width: 220,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: "#FFFFFF",
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "#D7C3A6",
    padding: 12,
  },

  card1: {
    backgroundColor: "#F3E7D3",
    width: "85%",
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#D0D0D0",
    alignItems: "center",
    marginBottom: 30,
    marginTop: 60,
  },

   requirementRow: {
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  requirementText: {
    fontSize: 12,
    color: "#7A6A5A",
    fontWeight: "600",
  },
  requirementTextMet: {
    color: "#2F855A",
  },


})

