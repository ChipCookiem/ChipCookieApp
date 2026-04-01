import { supabase } from "@/lib/supabase";
import { useSearchParams } from "expo-router/build/hooks";
import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";


export default function AdminReviews(){
    const params = useSearchParams();
    const item = (params as any).item;
    const[reviews, setReviews] = useState<any[]>([]);
    const[menuItems, setMenuItems] = useState <any[]>([]);
    

    

const handleMenuItems = async () => {
  const {data, error}: {data: any, error: any} = await supabase
  .from("menu_items")
  .select("name");

    if (error){
         console.log("Error fetching reviews", error);
        } else {
            setMenuItems(data);
        }
};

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
    handleMenuItems();
}, []);



    return(
    <ScrollView style={{padding: 20, backgroundColor: "white",}}>

        
      <Text style={styles.titlefinal}>Reviews</Text>
      <Text style={styles.subtitle}>Read some our reviews from our {'\n'} most loyal customers!</Text>
      
    {reviews.map((f:any)=>(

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
  )
};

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

  titlefinal: {
    alignItems: 'center',
    fontSize: 26,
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