import { supabase } from "@/lib/supabase";
import { Stack } from "expo-router";
import { useSearchParams } from "expo-router/build/hooks";
import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";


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
        .select("*, users_table(email, first_name, last_name))")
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
      <SafeAreaView style={{flex: 1, backgroundColor: 'white'}} edges={['bottom']}>
    <ScrollView style={{backgroundColor: "white", flex: 1, paddingHorizontal: 20}}>

      {/* header */}
      <Stack.Screen options={{
        headerShown: true, 
        headerBackButtonDisplayMode: 'generic', 
        headerTitle: "Reviews", 
        headerTitleStyle: styles.titlefinal,
        }} />

      <Text style={styles.subtitle}>Read some our reviews from our {'\n'} most loyal customers!</Text>
      
    {reviews.map((f:any)=>(

    <View key={f.id} style={{padding: 12, borderRadius: 10, backgroundColor: "#F3E7D3", gap: 8}}>  
      <Text style={styles.name}>{f.users_table.first_name} {f.users_table.last_name}</Text>
      <Text>Favorite Item: {f.item}</Text>
      <Text>Rating: {f.rating}/5</Text>
      <Text>Feedback: {f.feedback}</Text>
      <Text>Options chosen: {""}
          {Object.keys(f.options)
          .map((key)=>optionsDefined[key])
          .join(", ")
          }
      </Text>
    </View>
 
  ))}
    </ScrollView>
    <Text style={styles.subtext}>Fresh cookies. Fast pickup.{'\n'} ChipCookie.</Text>
    </SafeAreaView>
  )
};

        const styles = StyleSheet.create({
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
    fontSize: 12,
    marginTop: 'auto',
    marginBottom: 10,
    textAlign: 'center',
    fontWeight: 700,
  },

  titlefinal: {
    alignItems: 'center',
    fontSize: 26,
    fontWeight: 800,
    textAlign: 'center',
    borderRadius: 20,
    borderWidth: 0,
    borderColor: "black",
    color: "#3E2418", 

  }, 


   subtitle: {
    alignItems: 'center',
    fontSize: 16,
    fontWeight: 500,
    textAlign: 'center',
    borderRadius: 20,
    borderColor: "black",
    marginBottom: 20,
    color: "#5C4A3A", 


  },
  name: {
    fontWeight: 'bold',
    fontSize: 20,
  },
});