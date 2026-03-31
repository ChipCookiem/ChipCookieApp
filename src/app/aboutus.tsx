import { Image } from 'expo-image';
import { Link } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

export default function aboutus() {
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: 'white', width: '100%' }}
      contentContainerStyle={{ paddingBottom: 24 }}
      showsVerticalScrollIndicator={false}
    >
    <View style={{flex: 1, backgroundColor: 'white', width: '100%'}}>
    <View style={{ alignItems: 'center', padding: 20}}>
    <View style={styles.cardtop}>
        <Text style={styles.title}>About Us</Text>
         </View>
         
        
<View style={styles.cardMiddle}>
   <Text style={styles.subtext2}>My Story</Text>
        <Text style={styles.subtext}>
               {'\n'}I began baking at a young age and quickly {'\n'}
      realized that it was something I truly loved. {'\n'}
      What started as simple experiments and sharing it {'\n'}with 
      friends and family slowly turned into a skill I {'\n'}
      wanted to grow and share. In August 2024, after {'\n'}
      support from family and friends, I officially {'\n'}
      turned this passion into my business, ChipCookie. {'\n'}
      One of my favorite parts is seeing the happiness {'\n'}
      on people&apos;s faces when they enjoy something I {'\n'}
      made. Each cookie reflects the time, care, and {'\n'}
      heart I put into my work. The name ChipCookie {'\n'}
      comes from an inside joke with my dad, making {'\n'}
      the business both meaningful and fun. 
      {'\n'}
      ~Founder Maryam Kassem </Text>  
   </View>

          <View style={{backgroundColor: "#F3E7D3", width: '110%', borderTopLeftRadius: 30, borderTopRightRadius: 30, marginTop: 40}}>
           <View style={{ alignItems: 'center', padding: 20}}>
            <Text style={styles.subtext1}>
    {'\n'}{'\n'}{'\n'}{'\n'} Ready to place your order? Sign in or sign up right below!
 </Text>
 

  <View style={styles.buttonContainer}>
          <Link href='/signin' style={styles.link}>Sign In</Link>
          <Link href='/signup' style={styles.link}>Sign Up</Link>

        <Image source={require("../../assets/images/ChipCookieLogo.jpeg")}
            style={{ width: 200, height: 200, borderRadius: 48, borderColor: 'black', borderWidth: 0, marginTop: 30 }}
            />  

        </View>
         </View>
         </View>
         </View>
          </View>
    </ScrollView>
        
              

 );
}


const styles = StyleSheet.create({
  view: {
    alignItems: 'center',
    backgroundColor: "#F3E7D3",
    flex: 1,
    borderTopLeftRadius: 35, 
    borderTopRightRadius: 35,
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
    textAlign: 'center',
   
},

link: {
    backgroundColor: "#6B3F1D",
    paddingVertical: 15,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 12,
    width: 350,
    color: 'white',
    textAlign: 'center',
    fontWeight: 800,
  },

   buttonContainer: {
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 20,
  },

  image: {
    width: 48,
    height: 48,
    marginTop: 30,
  },

  cardtop: {
    backgroundColor: "#F3E7D3",
    width: "85%",
    padding: 0,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#D0D0D0",
    alignItems: "center",
    marginBottom: 100,
    marginTop: 60,
    height: 70,
  },
  card: {
    backgroundColor: "#F3E7D3",
    width: "85%",
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#D0D0D0",
    alignItems: "center",
    marginBottom: 170,
  },
  subtext1: {
    fontSize: 12,
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    marginTop: -50,
    fontWeight: 500,

},

cardMiddle: {
    backgroundColor: "#F3E7D3",
    width: "85%",
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#D0D0D0",
    alignItems: "center",
    marginTop: -70,
     marginBottom: 30,
  },

   subtext2: {
    fontSize: 20,
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    fontWeight: 900,

},

});
