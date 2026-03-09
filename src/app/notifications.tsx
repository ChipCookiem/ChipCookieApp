import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function Notifications() {
    return(
    <View style={styles.view}>
      <View style={styles.card}>
      <Text style={styles.title}>Notifications</Text>
      <Text style={styles.subtext}>Want to change the way you receive notifications?</Text>
    </View>
    </View>




        )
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
    marginTop: 70,
  },
 
  subtext: {
    alignItems: 'center',
    fontSize: 12,
    marginBottom: 10,
  },


});