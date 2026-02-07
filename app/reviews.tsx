import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function aboutus() {
  return (
    <View style={styles.view}>
        <Text style={styles.title}>ChipCookie{'\n'}Our Reviews </Text>
        <Text style={styles.subtext}>Read what our loyal customers have to say!</Text>
        <Text style={styles.reviewbox}>5 Stars! {'\n'} I love it!</Text> 
        <View style={styles.view}>
        <Text style={styles.reviewboxtwo}>5 stars!</Text>
    </View>
    </View> 
  )
}

const styles = StyleSheet.create({
  view: {
    backgroundColor: "#1a222bff",
    alignItems: 'center',
    flex: 1, 
    paddingBottom: 10,
  },

  title: {
    padding: 20,
    fontSize: 32,
    fontWeight: "bold",
    color: "white"
  },

subtext: {
    fontSize: 18,
    color:"white",
    textAlign: "center",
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

  reviewbox: {
    fontSize: 16,
    color: "black",
    marginTop: 70,
    backgroundColor: "white",

  },

  reviewboxtwo: {
    fontSize: 16,
    color: "black",
    marginTop: 80,
    backgroundColor: "white",

  }


});