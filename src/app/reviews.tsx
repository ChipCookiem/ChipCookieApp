import { supabase } from '@/lib/supabase';
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, TouchableHighlight, View } from 'react-native';

export default function Reviews(){
  const[selected, setSelected]= useState(false);
  const[isFastSelected, setIsFastSelected] = useState(false);
  const[isCookiesSelected, setisCookiesSelected] = useState(false);
  const[isServiceSelected, setisServiceSelected] = useState(false);
  const[isEasySelected, setisEasySelected] = useState(false);
  const[isSubmit, setisSubmit] = useState(false);
  const[isSubmitting, setisSubmitting] = useState(false);

  const router = useRouter();
  const { orderId } = useLocalSearchParams<{ orderId?: string }>();

  const handleBack = () => {
    if (orderId) {
      router.replace({
        pathname: "/(tabs)/previous",
        params: { openOrderId: String(orderId) },
      });
      return;
    }
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/(tabs)/previous");
  };
 
 const handleisSubmit=()=>{
    setisSubmitting(true);

    setTimeout(()=>{
      setisSubmitting(false);
      alert('Review Updates!');
    }, 2000);
  };

const OptionButton = ({
  id, text, onPress}: any) => {

  const buttonBackgroundColor = selected
    ? '#65898D33'
    : '#00000033';

  const buttonTextColor = selected 
    ? 'white'
    : 'white';

  const buttonStyle: any = {
    ...localStyle.preferenceButton, 
    backgroundColor: buttonBackgroundColor,
  };

  const buttonTextStyle: any = {
    ...localStyle.preferenceButtonText,
    color: buttonTextColor,
  };

  const onSelect = useCallback(()=>{
    const nextSelected = !selected;
    setSelected(nextSelected);
    onPress?.(id, nextSelected);
  }, [id, onPress, selected]);

  

  return (
     <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', borderColor: "red"}}>
     
 {/* Options section */}
      <TouchableHighlight 
      style={[buttonStyle, isFastSelected && {backgroundColor: "#3B2A1A"}, {outline: 'none', borderWidth: 0,}]} 
      onPress={() => setIsFastSelected(!isFastSelected)} 
      underlayColor='#3B2A1A'
       > 
      <Text style={buttonTextStyle}>Fast Pickup</Text> 
      </TouchableHighlight>


       <TouchableHighlight 
       style={[buttonStyle, isCookiesSelected && {backgroundColor: "#3B2A1A"}, {outline: 'none', borderWidth: 0,}]} 
       onPress={() => setisCookiesSelected(!isCookiesSelected)} 
       underlayColor='#3B2A1A' > 
       <Text style={buttonTextStyle}>Fresh Cookies</Text> 
       </TouchableHighlight> 


       <TouchableHighlight
        style={[buttonStyle, isServiceSelected && {backgroundColor: "#3B2A1A"}, {outline: 'none', borderWidth: 0,}]} 
       onPress={() => setisServiceSelected (!isServiceSelected)} 
       underlayColor='#3B2A1A' > 
       <Text style={buttonTextStyle}>Friendly Service</Text> 
       </TouchableHighlight>

       <TouchableHighlight 
       style={[buttonStyle, isEasySelected && {backgroundColor: "#3B2A1A"}, {outline: 'none', borderWidth: 0,}]} 
       onPress={() => setisEasySelected (!isEasySelected)} 
       underlayColor='#3B2A1A' > 
       <Text style={buttonTextStyle}>Easy to order</Text> 
       </TouchableHighlight>
       </View>
       );
      };
        const [item, setItem] = useState ("");
        const [rating, setRating] = useState(0);
        const [final, setFinal] = useState("");
        const [allReviews, setAllReviews] = useState ([]);
 {/* Ensure user is logged in and all fields meet requirements */}
        const handleSubmitReviews = async () => {
          try {
            const { data: {user} } = await supabase.auth.getUser();

            if(!user){
              Alert.alert("You must be logged in to sumbit feedback.");
              return;
            }

            if(!item || !item.trim()){
              Alert.alert("All fields must be filled.");
              return;
            }

             if(rating < 1){
              Alert.alert("All fields must be filled.");
              return;
            }

            if(!final || !final.trim()){
              Alert.alert("All fields must be filled.");
              return;
            }

            const {error}=await supabase
            .from("reviews")
            .insert([
              {
                email: user.email,
                item: item,
                rating,
                feedback: final,
                options: {
                  fastPickup: isFastSelected,
                  freshCookies: isCookiesSelected,
                  friendlyService: isServiceSelected,
                  easyOrder: isEasySelected
                },
                created_at: new Date()
              }
            ]);
            if(error){
              console.error("Error submitting review:", error);
              alert("Failed to submit feedback.")
            }
            else{
              Alert.alert("Review has been sumbited!");
              setItem("");
              setRating(0);
              setFinal("");
              setIsFastSelected(false);
              setisCookiesSelected(false);
              setisServiceSelected(false);
              setisEasySelected(false);  
              handleBack();
            }
        }
        catch(err){
          alert("Error.");
        }
      };


      return(
        <KeyboardAvoidingView style={{flex:1}}
        behavior={Platform.OS === "ios" ? "padding" : 'height'}>
        <ScrollView contentContainerStyle={{padding: 0, flexGrow: 1}}>
      <View style={styles.view}>
          <View style={styles.topRow}>
            <Pressable
              onPress={handleBack}
              style={({ pressed }) => [styles.backButton, pressed && { opacity: 0.8 }]}
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <Ionicons name="chevron-back" size={22} color="#6B3F1D" />
            </Pressable>
          </View>
          <View style={styles.card1}>
          <Text style={styles.title}>Reviews</Text>
          <Text style={styles.subtext}>Leave a review below!</Text>
          <Text style={styles.subtext}>What did you enjoy about your order with ChipCookie?</Text>
          <OptionButton/>
</View>
      <View style={styles.view}>
        <View style={styles.card}>
          <Text style={styles.subtext}>Was there a certain item you enjoyed from your order? </Text>
             <TextInput
                            style={styles.input}
                            placeholder="Type here"
                            placeholderTextColor="#7A6A5A"
                            value={item}
                            onChangeText={setItem}
                            numberOfLines={1}
                            maxLength={50}
                          />
        </View>

        <View style={styles.card}>
           {/* Allow user to chose our of 5 stars */}
          <Text style={styles.subtext}>Out of 5 stars what would you rate your order? </Text>
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Pressable
                key={star}
                onPress={() => setRating(star)}
                style={styles.starButton}
                accessibilityRole="button"
                accessibilityLabel={`Rate ${star} stars`}
              >
                <Ionicons
                  name={star <= rating ? "star" : "star-outline"}
                  size={28}
                  color={star <= rating ? "#6B3F1D" : "#B8AA96"}
                />
              </Pressable>
            ))}
          </View>
        </View>
        <View style={styles.card}>
          <Text style={styles.subtext}>Do you have anything else to say! </Text>
             <TextInput
                            style={styles.input}
                            placeholder="Type here"
                            placeholderTextColor="#7A6A5A"
                            value={final}
                            onChangeText={setFinal}
                            numberOfLines={1}
                            maxLength={50}
                            multiline={true}
                          />
        </View>


        <Pressable
          style={({ pressed }) => [styles.button, pressed && { opacity: 0.85 }]}
          onPress={handleSubmitReviews}
            >
              <Text style={styles.label}>
                { isSubmitting ? "Submitting..." : "Submit"}
              </Text>
          </Pressable>
        

        <Text style={styles.subtext}>Fresh cookies. Fast pickup.{'\n'} ChipCookie.</Text>

      </View>
       </View>
       </ScrollView>
       </KeyboardAvoidingView>

       
      );
    };

    

 const styles = StyleSheet.create({

  view: {
    backgroundColor: "#fff",
    alignItems: 'center',
    justifyContent: 'flex-start',
    flex: 1,
  },
  topRow: {
    width: 350,
    flexDirection: "row",
    alignItems: "center",
    marginTop: 40,
    marginBottom: 8,
  },
  backButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#F3E7D3",
    borderWidth: 1,
    borderColor: "#D7C3A6",
    alignItems: "center",
    justifyContent: "center",
  },

  title: {
    padding: 20,
    fontSize: 32,
    fontWeight: "bold",
  },

subtext: {
    fontSize: 12,
    marginBottom: 12,
    textAlign: 'center',
},

subtext1: {
    fontSize: 12,
    marginBottom: 20,
    textAlign: 'center',
    marginTop: -20,

},

link: {
    fontSize: 16,
    padding: 5,
    borderWidth: 6,
    borderColor: "white",
    backgroundColor: "white",
  },

  card: {
    backgroundColor: "#F3E7D3",
    width: 350,
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#D0D0D0",
    alignItems: "center",
    marginBottom: 30,
  },

   card1: {
    backgroundColor: "#F3E7D3",
    width: 350,
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#D0D0D0",
    alignItems: "center",
    marginBottom: 30,
    marginTop: 0,
  },

  input: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#D0D0D0",
    margin: 12,
    width: "100%",
    minHeight: 20,
  },
    label: {
    color: "white",
    fontWeight: "600",
    marginTop: 10,
    marginBottom: 5,
  },

  button: {
    backgroundColor: "#6B3F1D",
    borderRadius: 10,
    paddingVertical: 5,
    marginTop: -20,
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  starsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginVertical: 8,
  },
  starButton: {
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
});

const localStyle= StyleSheet.create({

    preferenceButton: {
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    width: 'auto',
    height: 30,
    borderRadius: 30,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 5,
    marginVertical: 5,
    marginRight: 10,
    borderColor: '#1DA1F2'
    },

    preferenceButtonText: {
    textTransform: 'uppercase',
    fontSize: 10,
    lineHeight: 14,
    alignItems: 'center',
    letterSpacing: 0.8,
    color: '#003c43',
    },
  });