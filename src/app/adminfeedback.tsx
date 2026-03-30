import { supabase } from "@/lib/supabase";
import React, { useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";


export default function AdminFeedback(){
    const[feedback, setFeedback] = useState([]);
    const [reply, setReply] = useState ({});
    const [replies, setReplies] = useState <any>({});
    const [newFeedback, setNewFeedback] = useState("");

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


 const handleMessage = async (id: any, replyMessage: any)=>{
  const {error}=await supabase
  .from("help_feedback")
  .update({reply_message: replyMessage})
   .eq("id", id);
       if(error){
        console.log("Error submitting feedback", error);
        Alert.alert("Error sumbitting feedback. Please try again later");
      }
        else{
          Alert.alert("Feedback submitted!");
          setReply((prev: any) => ({
            ...prev, 
            [id]: "",
          }));
        }
 }


 const handleAnswered = async (id: any)=>{
    const {error} = await supabase
        .from("help_feedback")
        .update({status: "Answered"})
        .eq("id", id);

         if(error){
      console.log("Error marking answered", error);
    }
    else{
      Alert.alert("Review has been answered!")
      handleFeedback();
    }
  }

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
      
    <ScrollView style={{padding: 30}}>

      <View style={styles.titlecard}>
      <Text style={styles.title}>Feedback Received</Text>
      </View>

    {feedback.map((f: any) => (   

    <View key={f.id} style={{marginBottom: 12, padding: 8, borderWidth: 0, borderRadius: 20, backgroundColor: "#F3E7D3"}}>  
   
    <Text style={{ fontWeight: "bold"}}>ID: {f.id}</Text>

    <Text>Created at: {new Date(f.created_at).toLocaleString()}</Text>
    
    <Text>Email: {f.email}</Text>

    <Text>Message: {f.message}</Text>

    <View style={styles.bottomcard}>
      <Text style={styles.messagetitle}>Reply to feedback below.</Text>
      
       <Text style={styles.labeltop}></Text>
              <TextInput
                style={{height: 100,
                  borderWidth: 1,
                  borderColor: "#7A6A5A",
                  width: "100%",                  borderRadius: 8,
                  padding: 10,
                }}
                placeholder="Type here"
                placeholderTextColor="#7A6A5A"
                value={replies[f.id] || ""}
                onChangeText={(text)=>
                  setReplies((prev: any)=>({
                    ...prev,
                    [f.id]: text,
                  })
                )
                }
                numberOfLines={4}
                maxLength={50}
                multiline={true}
              />

      
    </View>

    <Pressable
                  style={styles.button}
                  onPress={()=>handleMessage(f.id, (replies as any)[f.id])}
                  
            >
              <Text style={{color: "white", fontWeight: "600",}}>Send Message</Text>
            </Pressable>



     <Pressable
                  style={styles.button}
                  onPress={()=>handleAnswered(f.id)}
                  
            >
              <Text style={{color: "white", fontWeight: "600",}}>Mark as answered</Text>
            </Pressable>


    <Pressable
      style={styles.button}
      onPress={()=>handleDelete(f.id)}
      
>
  <Text style={{color: "white", fontWeight: "600",}}>Delete</Text>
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
   titlecard: {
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
    backgroundColor: "#3E2418",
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
  messagetitle: {
    alignItems: 'center',
    fontSize: 16,
    marginBottom: 5,
    textAlign: 'center',
    fontWeight: 700,
    marginTop: 5,
  },
  labeltop: {
    color: "black",
    fontWeight: "600",
    marginTop: 10,
    marginBottom: 4,
  },

   bottomcard: {
    backgroundColor: "#f7efe3ff",
    width: "85%",
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#D0D0D0",
    marginTop: 30,
    marginBottom: 20,
    alignItems: "center",
    alignSelf: "center"
  },
 


});
