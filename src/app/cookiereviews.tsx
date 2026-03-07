import { supabase } from "@/lib/supabase";
import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";


export default function AdminReviews(){
    const[reviews, setReviews] = useState([]);
    



const handleReviews = async () => {
    const {data, error}: {data: any, error: any}=await supabase
        .from("reviews")
        .select("*")
        .eq("status", "approved")
        .order("created_at", { ascending: false});
        

        if (error){
         console.log("Error fetching reviews", error);
        } else {
            setReviews(data);
        }
};



const optionsDefined: any ={
    freshCookies: "Fresh Cookies",
    easyOrder: "Easy to Order",
    fastPickup: "Fast Pickup",
    friendlyService: "Friendly Service",
}

useEffect(()=>{
    handleReviews();
}, []);


    return(
    <ScrollView style={{padding: 20, backgroundColor: "white",}}>

        <View style={styles.card}>
      <Text style={styles.title}>Reviews</Text>
      </View>
    {reviews.map((f: any) => (   

    <View key={f.id} style={{marginBottom: 12, padding: 12, borderWidth: 0, borderRadius: 10, backgroundColor: "#F3E7D3"}}>  
   
    <Text style={{ fontWeight: "500", color: 'black'}}>
    <Text>Favorite Item: {f.item} {'\n'}</Text>
    <Text>Rating: {f.rating}/5{'\n'}</Text>
    <Text>Feedback: {f.feedback}{'\n'}</Text>
    <Text>Options chosen: {""}
        {Object.keys(f.options)
        .map((key)=>optionsDefined[key])
        .join(", ")
        }</Text>
        </Text>

    </View>
    
        
        

        

    
        ))}
        <View>
        <Text style={styles.subtext}>Fresh cookies. Fast pickup.{'\n'} ChipCookie.</Text>


        </View>
        </ScrollView>
    

        );
    }

        const styles = StyleSheet.create({
  view: {
    backgroundColor: "#F3E7D3",
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },

    title: {
    alignItems: 'center',
    fontSize: 22,
    fontWeight: 700,
    textAlign: 'center',
    color: 'white'
  }, 

    card: {
    backgroundColor: "#6B3F1D",
    width: "85%",
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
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

  subtext: {
    alignItems: 'center',
    fontSize: 12,
    marginBottom: 10,
    textAlign: 'center',
    fontWeight: 700,
  },

});