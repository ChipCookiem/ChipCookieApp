import { supabase } from "@/lib/supabase";
import React, { useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";


export default function AdminReviews(){
    const[reviews, setReviews] = useState([]);



const handleReviews = async () => {
    const {data, error}: {data: any, error: any}=await supabase
        .from("reviews")
        .select("*")
        .order("created_at", { ascending: false});

        if (error){
         console.log("Error fetching reviews", error);
        } else {
            setReviews(data);
        }
};


const handleDelete = async (id: any)=>{
  const {error} = await supabase
    .from("reviews")
    .delete()
    .eq("id", id);

    if(error){
      console.log("Error marking as complete.", error);
    }
    else{
      handleReviews();
    }
  }

  const handleApproved = async (id: any)=>{
    const {error} = await supabase
        .from("reviews")
        .update({status: "approved"})
        .eq("id", id);

         if(error){
      console.log("Error marking Approved", error);
    }
    else{
      Alert.alert("Review has been Approved!")
      handleReviews();
    }
  }

  const handleDeclined = async (id: any)=>{
    const {error} = await supabase
        .from("reviews")
        .update({status: "decline"})
        .eq("id", id);

         if(error){
      console.log("Error marking decline", error);
    }
    else{
      Alert.alert("Review has been declined.")
      handleReviews();
    }
  }

const optionsDefined: any ={
    freshCookies: "Fresh Cookies",
    easyOrder: "Easy to Order",
    fastPickup: "Fast Pickup",
    friendlyService: "Friendly Service",
    approved: "This review is showing",
    decline: "This review is not showing",
    pending: "Pending review"
}

useEffect(()=>{
    handleReviews();
}, []);


    return(
    <ScrollView style={{padding: 20}}>

       
      <Text style={styles.title}>Reviews Received</Text>
      <Text style={styles.subtitle}>Newest reviews appear first.</Text>

     
      
      
    {reviews.map((f: any) => (   

    <View key={f.id} style={{marginBottom: 12, padding: 8, borderWidth: 0, borderRadius: 20, backgroundColor: "#F3E7D3"}}>  
    <Text style ={{fontWeight: "bold"}}>Reviews </Text>
    <Text>Email: {f.email}</Text>
    <Text>Created at: {new Date(f.created_at).toLocaleString()}</Text>
    <Text>Item: {f.item}</Text>
    <Text>Rating: {f.rating}</Text>
    <Text>Feedback: {f.feedback}</Text>
    <Text>Options chosen: {""}
        {Object.keys(f.options)
        .map((key)=>optionsDefined[key])
        .join(", ")
        }</Text>
    <Text>Status: {f.status}</Text>

         <Pressable
              style={styles.button}
              onPress={()=>handleApproved(f.id)}
              
        >
          <Text style={{color: "white", fontWeight: "600",}}>Approve</Text>
        </Pressable>

    <Pressable
              style={styles.button}
              onPress={()=>handleDeclined(f.id)}
              
        >
          <Text style={{color: "white", fontWeight: "600",}}>Decline</Text>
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
    fontWeight: 800,
    textAlign: 'center',
    padding: 18,
    borderRadius: 20,
    borderWidth: 0,
    borderColor: "black",
    marginBottom: -30,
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
    marginTop: 0,
    color: "#5C4A3A", 


  }, 

    card: {
    backgroundColor: "#F3E7D3",
    width: "85%",
    padding: 18,
    borderRadius: 20,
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

    titlecard: {
    backgroundColor: "#FFF",
    width: "85%",
    padding: 18,
    borderRadius: 20,
    borderWidth: 0,
    borderColor: "black",
    alignItems: "center",
    marginBottom: 30,
    marginTop: 40,
    justifyContent: 'center',
    alignSelf: 'center',
  },


});