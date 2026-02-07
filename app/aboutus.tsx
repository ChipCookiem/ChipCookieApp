import { Image } from 'expo-image';
import { Link } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';





export default function aboutus() {
  return (
    <View style={styles.view}>
        <Text style={styles.title}>About Us</Text>

          
        <Text style={styles.subtext}>
              I began baking at a young age and quickly 
              realized {'\n'}that it was something I truly loved. 
              What started as {'\n'} simple experiments and sharing 
              it with friends and family {'\n'} slowly turned into a skill 
              I wanted to grow and share. In August {'\n'} of 2024 after 
              support from said family and friends I  {'\n'} officially turned 
              this passion into my business ChipCookie. One of {'\n'} my 
              favorite parts is seeing the happiness on peoples {'\n'}
              faces when they enjoy something I made. Each cookie  {'\n'}
              reflects the time care and heart I put into my work. {'\n'}
              The name ChipCookie comes from an inside joke with my {'\n'}
              dad making the business both meaningful and fun.{'\n'}
              ~Founder Maryam Kassem {'\n'} </Text>
              

              

            
            <Image source={require("../assets/images/ChipCookieLogo.jpeg")}
            style={{ width: 200, height: 200, borderRadius: 48, borderColor: 'black', borderWidth: 2 }}
            />

            
            


<Text style={styles.subtext}>
    {'\n'}{'\n'}{'\n'}{'\n'} Ready to place your order? Sign in or sign up right below!
 </Text>

        <View style={styles.buttonContainer}>
          <Link href='/signin' style={styles.link}>Sign In</Link>
          <Link href='/signup' style={styles.link}>Sign Up</Link>

        </View>

       
        </View>
    
  )
}

const styles = StyleSheet.create({
  view: {
    alignItems: 'center',
    backgroundColor: 'white',
    justifyContent: 'center'
  },

title: {
    padding: 20,
    fontSize: 32,
    fontWeight: "bold",
  },

subtext: {
    fontSize: 12,
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center'
  },

 link: {
    fontSize: 16,
    padding: 10,
    borderWidth: 6,
    borderColor: "white",
    backgroundColor: "lightgray",
    borderRadius: 20,
    margin: "auto",
    marginVertical: 10,
    width: 100,
    textAlign: 'center'
  },


  buttonContainer: {
    marginBottom: '50%'
  },

  image: {
    width: 48,
    height: 48,
  }
  

});
