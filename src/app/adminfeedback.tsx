import { supabase } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const theme = { bg: "#FFFBF7", border: "#D7C3A6", primary: "#6B3F1D", text: "#3B2A1A" };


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
        Alert.alert(
          "Error sending message",
          error.message ?? "Please try again later.",
        );
      }
        else{
          Alert.alert("Message sent");
          setReplies((prev: any) => ({
            ...prev, 
            [id]: "",
          }));
          
          handleFeedback();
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
      Alert.alert(
        "Error deleting message",
        error.message ?? "Could not delete this feedback.",
      );
    }
    else{
      Alert.alert("Feedback deleted");
      handleFeedback();
    }
  }

useEffect(()=>{
    handleFeedback();
}, []);


    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }} edges={["top"]}>
        <View style={styles.topBar}>
          <Pressable
            style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.7 }]}
            onPress={() => router.replace("/admin/tabs/account")}
            hitSlop={12}
          >
            <Ionicons name="arrow-back" size={24} color={theme.primary} />
          </Pressable>
          <Text style={styles.topBarTitle}>Feedback</Text>
          <View style={styles.backBtn} />
        </View>
        <ScrollView style={{ flex: 1, padding: 20 }}>
          <Text style={styles.titlefinal}>Feedback Received</Text>
      <Text style={styles.subtitle}>Newest feedback appear first.</Text>
     
    {feedback.map((f: any) => (   

    <View key={f.id} style={{marginBottom: 12, padding: 8, borderWidth: 0, borderRadius: 20, backgroundColor: "#F3E7D3"}}>  
   
    <Text style ={{fontWeight: "bold"}}>Feedback: </Text>

    <Text>Created at: {new Date(f.created_at).toLocaleString()}</Text>
    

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


{/*
     <Pressable
                  style={styles.button}
                  onPress={()=>handleAnswered(f.id)}
                  
            >
              <Text style={{color: "white", fontWeight: "600",}}>Mark as answered</Text>
            </Pressable>
            */}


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
      </SafeAreaView>

        );
    }

        const styles = StyleSheet.create({
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
    backgroundColor: theme.bg,
  },
  backBtn: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  topBarTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: theme.text,
  },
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
    marginTop: 20,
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
    marginTop: -20,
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
