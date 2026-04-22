import { supabase } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import { useSearchParams } from "expo-router/build/hooks";
import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function AdminReviews() {
  const router = useRouter();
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

{/*  Fetch reviews*/}

const handleReviews = async () => {
    const {data, error}: {data: any, error: any}=await supabase
        .from("reviews_with_users")
        .select("*")
        .eq("status", "approved")
        .order("created_at", { ascending: false});

        

        if (error){
         console.log("Error fetching reviews", error);
        } else {
            setReviews(data);
        }
};



{/* Fix apperance of reviews */}
const optionsDefined: any ={
    freshCookies: "Fresh Cookies",
    easyOrder: "Easy to Order",
    fastPickup: "Fast Pickup",
    friendlyService: "Friendly Service",
}



  useEffect(() => {
    handleReviews();
    handleMenuItems();
  }, []);

  function handleBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(tabs)/menu");
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "white" }} edges={["top", "bottom"]}>
      <Stack.Screen
        options={{
          headerShown: false,
        }}
      />
      <View style={styles.topBar}>
        <Pressable
          onPress={handleBack}
          style={({ pressed }) => [styles.backButton, pressed && { opacity: 0.75 }]}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="chevron-back" size={24} color="#6B3F1D" />
        </Pressable>
        <Text style={styles.topBarTitle}>Reviews</Text>
        <View style={styles.topBarSpacer} />
      </View>
      <ScrollView style={{ backgroundColor: "white", flex: 1, paddingHorizontal: 20 }}>

      <Text style={styles.subtitle}>Read some our reviews from our {'\n'} most loyal customers!</Text>
      
      {/* Show reviews */}
    {reviews.map((f:any)=>(

    <View key={f.id} style={{padding: 12, borderRadius: 10, backgroundColor: "#F3E7D3", gap: 8}}>  
      <Text style={styles.name}>{f.first_name} {f.last_name}</Text>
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
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 8,
    backgroundColor: "#FFFFFF",
  },
  backButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    backgroundColor: "#F3E7D3",
  },
  topBarTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: "#3B2A1A",
  },
  topBarSpacer: {
    width: 36,
    height: 36,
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
    fontSize: 12,
    marginTop: 'auto',
    marginBottom: 10,
    textAlign: 'center',
    fontWeight: 700,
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