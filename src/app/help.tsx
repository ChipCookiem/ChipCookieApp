import React, { useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableWithoutFeedback, View } from 'react-native';


  
  const KeyboardAvoidingComponent = () => {
    const [feedback, setFeedback] = useState("");
  return (
    <KeyboardAvoidingView 
    style={{flex: 1}}
    behavior={Platform.OS === 'ios' ? 'padding' : 'height'} >
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <ScrollView contentContainerStyle={styles.view}>

    <View style={styles.view}>
      <View style={styles.card}>
      <Text style={styles.title}>Help Center</Text>
      <Text style={styles.subtext}>At ChipCookie we are always here to help!</Text>
    </View>

    <View style={styles.subsection}>
      <Text style={styles.subtitle}>Frequently asked questions</Text>
      <Text style={styles.subtitletwo}>Are your cookies fresh?</Text>
      <Text style={styles.questiontext}>At ChipCookie we bake to order meaning no cookies will be baked till you order. This also ensures no cookie goes unloved!</Text>
      <Text style={styles.subtitletwo}>Can I change my pickup date or time?</Text>
      <Text style={styles.questiontext}>At ChipCookie we are here to help you in anyway. Please contant Chipcookie@gmail.com for more help.</Text>
    </View>

    <View style={styles.bottomcard}>
      <Text style={styles.title}>Want to ask a question or leave some feedback?</Text>
      <Text style={styles.subtext}>Let us know below!</Text>
      
       <Text style={styles.label}>Feedback</Text>
              <TextInput
                style={styles.input}
                placeholder="Type here"
                placeholderTextColor="#7A6A5A"
                value={feedback}
                onChangeText={setFeedback}
                numberOfLines={4}
                maxLength={50}
                multiline={true}
              />
      
    </View>

    
    <Text style={styles.subtext}>Fresh cookies. Fast pickup.{'\n'} ChipCookie.</Text>

    </View>
    </ScrollView>
    </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

export default KeyboardAvoidingComponent;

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

  subtext: {
    alignItems: 'center',
    fontSize: 12,
    marginBottom: 10,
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
  },

  subsection: {
    alignItems: 'flex-start',
    width: '100%'
  },

  subtitle: {
    fontSize: 20,
    color: 'black',
    textAlign: 'left',
    marginTop: 30,
    marginLeft: 15,
  },
  subtitletwo: {
    fontSize: 20,
    color: 'black',
    textAlign: 'left',
    marginTop: 15,
    marginLeft: 15,
  },
  
   questiontext: {
    fontSize: 12,
    color: 'black',
    textAlign: 'left',
    marginTop: 15,
    marginLeft: 15,
  },

  bottomcard: {
    backgroundColor: "#F3E7D3",
    width: "85%",
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#D0D0D0",
    alignItems: "center",
    bottom: 20,
    marginTop: 100,
  },

  label: {
    color: "#3B2A1A",
    fontWeight: "600",
    marginTop: 10,
    marginBottom: 4,
  },
  
  input: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#D7C3A6",
    margin: 12,
    width: "100%",
    minHeight: 80,
  },

  image: {
    width: 48,
    height: 48,
  },
});