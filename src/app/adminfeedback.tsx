import { supabase } from "@/lib/supabase";
import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";


export default function AdminFeedback(){
    const[feedback, setFeedback] = useState([]);

const COLORS = {
  WHITE: "#FFFFFF",
  BEIGE: "#F3E7D3",
  BROWN: "#6B3F1D",
  DARK: "#3B2A1A",
}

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

      
      <Text style={styles.titlefinal}>Feedback Received</Text>
      <Text style={styles.subtitle}>Newest feedback appear first.</Text>
     
    {feedback.map((f: any) => (   

    <View key={f.id} style={{marginBottom: 12, padding: 8, borderWidth: 0, borderRadius: 20, backgroundColor: "#F3E7D3"}}>  
   
    <Text style ={{fontWeight: "bold"}}>Feedback: </Text>
    <Text>Email: {f.email}</Text>

    <Text>Created at: {new Date(f.created_at).toLocaleString()}</Text>
    

    <Text>Message: {f.message}</Text>

    <Pressable
      style={styles.button}
      onPress={()=>handleDelete(f.id)}
      
>
  <Text style={{color: "white", fontWeight: "600",}}>Mark as answered</Text>
</Pressable>

    </View>
     ))}
    <View>
    <Text style={styles.subtextbottom}>Fresh Cookies. Fast Pickup. {'\n'} ChipCookie.</Text>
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
    backgroundColor: "#F3E7D3",
    width: "85%",
    padding: 18,
    borderRadius: 18,
    borderWidth: 0,
    borderColor: "black",
    alignItems: "center",
    marginBottom: 30,
    marginTop: 40,
    justifyContent: 'center',
    alignSelf: 'center',
  },

  button: {
    backgroundColor: "#6B3F1D",
    borderRadius: 10,
    paddingVertical: 14,
    marginTop: 18,
    alignItems: "center",
    marginRight: 30,
    marginLeft: 30,
  },

  subtextbottom: {
    alignItems: 'center',
    fontSize: 12,
    marginBottom: 10,
    textAlign: 'center',
    fontWeight: 700,
  },
  buttontest: {
    backgroundColor: "#cb805fff",
    borderRadius: 10,
    paddingVertical: 5,
    marginTop: 18,
    alignItems: "center",
    paddingHorizontal: 20,
  },

  titlefinal: {
    alignItems: 'center',
    fontSize: 22,
    fontWeight: 800,
    textAlign: 'center',
    padding: 18,
    borderRadius: 20,
    borderWidth: 0,
    borderColor: "black",
    marginBottom: 20,
    marginTop: 40,
    color: "#3E2418", 

  }, 

   subtitle: {
    alignItems: 'center',
    fontSize: 16,
    fontWeight: 500,
    textAlign: 'center',
    padding: 18,
    borderRadius: 20,
    borderWidth: 0,
    borderColor: "black",
    marginBottom: 20,
    marginTop: -50,
    color: "#5C4A3A", 


  }, 


});
