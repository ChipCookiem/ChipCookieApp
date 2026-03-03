import { supabase } from "@/lib/supabase";
import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";


export default function AdminFeedback(){
    const[feedback, setFeedback] = useState([]);



const handleFeedback = async () => {
    const {data, error}: {data: any, error: any}=await supabase
        .from("help_feedback")
        .select("*")

        if (error){
         console.log("Error fetching feedback", error);
        } else {
            setFeedback(data);
        }
};

useEffect(()=>{
    handleFeedback();
}, []);


    return(
    <ScrollView style={{padding: 20}}>

        <View style={styles.card}>
      <Text style={styles.title}>Feedback Received</Text>
      </View>
    {feedback.map((f: any) => (   

    <View key={f.id} style={{marginBottom: 12, padding: 8, borderWidth: 1}}>  
   
    <Text style={{ fontWeight: "bold"}}>ID: {f.id}</Text>
    
    <Text>Message: {f.message}</Text>
   
    </View>
    
        ))}
        </ScrollView>
    

        );
    }

        const styles = StyleSheet.create({
  view: {
    backgroundColor: "#fff",
    alignItems: 'center',
    justifyContent: 'center',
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
    marginTop: 40,
    justifyContent: 'center'
  },
});
