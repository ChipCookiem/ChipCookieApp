import { supabase } from "@/lib/supabase";
import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";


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

const handleDelete = async (id: any)=>{
  const {error} = await supabase
    .from("help_feedback")
    .delete()
    .eq("id", id);

    if(error){
      console.log("Error marking as complete.", error);
    }
    else{
      handleFeedback();
    }
  }

useEffect(()=>{
    handleFeedback();
}, []);


    return(
    <ScrollView style={{padding: 20}}>

        <View style={styles.card}>
      <Text style={styles.title}>Feedback Received</Text>
      </View>
    {feedback.map((f: any) => (   

    <View key={f.id} style={{marginBottom: 12, padding: 8, borderWidth: 2, borderRadius: 10,}}>  
   
    <Text style={{ fontWeight: "bold"}}>ID: {f.id}</Text>
    
    <Text>Email: {f.email}</Text>

    <Text>Message: {f.message}</Text>

    <Pressable
      style={styles.button}
      onPress={()=>handleDelete(f.id)}
      
>
  <Text style={{color: "#3B2A1A", fontWeight: "800",}}>Mark as answered</Text>
</Pressable>

    </View>
     ))}
    <View>
    <Text>Fresh Cookies. Fast Pickup. ChipCookie.</Text>
    </View>
    
       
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
    justifyContent: 'center',
  }, 

    card: {
    backgroundColor: "#EFEFEF",
    width: "85%",
    padding: 18,
    borderRadius: 18,
    borderWidth: 3,
    borderColor: "#D0D0D0",
    alignItems: "center",
    marginBottom: 30,
    marginTop: 40,
    justifyContent: 'center',
    alignSelf: 'center',
  },

  button: {
    backgroundColor: "#F3E7D3",
    borderRadius: 10,
    paddingVertical: 14,
    marginTop: 18,
    alignItems: "center",
  },

});
