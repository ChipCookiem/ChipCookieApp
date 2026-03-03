import { supabase } from '@/lib/supabase';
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
    ? '#1DA1F2'
    : '#FFFFFF00';

  const buttonTextColor = selected 
    ? '#FFFFFF'
    : '#1DA1F2';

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
     <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center'}}>
     

      <TouchableHighlight 
      style={[buttonStyle, isFastSelected && {backgroundColor: "#65898D33"}]} 
      onPress={() => setIsFastSelected(!isFastSelected)} 
      underlayColor='#65898D33' > 
      <Text style={buttonTextStyle}>Fast Pickup</Text> 
      </TouchableHighlight>


       <TouchableHighlight 
       style={[buttonStyle, isCookiesSelected && {backgroundColor: "#65898D33"}]} 
       onPress={() => setisCookiesSelected(!isCookiesSelected)} 
       underlayColor='#65898D33' > 
       <Text style={buttonTextStyle}>Fresh Cookies</Text> 
       </TouchableHighlight> 


       <TouchableHighlight
        style={[buttonStyle, isServiceSelected && {backgroundColor: "#65898D33"}]} 
       onPress={() => setisServiceSelected (!isServiceSelected)} 
       underlayColor='#65898D33' > 
       <Text style={buttonTextStyle}>Friendly Service</Text> 
       </TouchableHighlight>

       <TouchableHighlight 
       style={[buttonStyle, isEasySelected && {backgroundColor: "#65898D33"}]} 
       onPress={() => setisEasySelected (!isEasySelected)} 
       underlayColor='#65898D33' > 
       <Text style={buttonTextStyle}>Easy to order</Text> 
       </TouchableHighlight>
       </View>
       );
      };
        const [item, setItem] = useState ("");
        const [feedback, setFeedback] = useState("");
        const [final, setFinal] = useState("");
        const [allReviews, setAllReviews] = useState ([]);

        const handleSubmitReviews = async () => {
          try {
            const { data: {user} } = await supabase.auth.getUser();

            if(!user){
              Alert.alert("You must be logged in to sumbit feedback.");
              return;
            }

            const {error}=await supabase
            .from("reviews")
            .insert([
              {
                email: user.email,
                item: item,
                rating: parseInt(feedback),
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
              alert("Review has been sumbited!");
              setItem("");
              setFeedback("");
              setFinal("");
              setIsFastSelected(false);
              setisCookiesSelected(false);
              setisServiceSelected(false);
              setisEasySelected(false);  
            }
        }
        catch(err){
          alert("Error.");
        }
      };


      return(
        <KeyboardAvoidingView style={{flex:1}}
        behavior={Platform.OS === "ios" ? "padding" : 'height'}>
        <ScrollView contentContainerStyle={{padding: 16, flexGrow: 1}}>
      <View style={styles.view}>
          <View style={styles.card}>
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
          <Text style={styles.subtext}>Out of 5 stars what would you rate your order? </Text>
             <TextInput
                            style={styles.input}
                            placeholder="1-5"
                            placeholderTextColor="#7A6A5A"
                            value={feedback}
                            onChangeText={(text)=>{
                              const cleaned = text.replace(/[^1-5]/g, "");
                              setFeedback(cleaned);
                            }}
                            numberOfLines={1}
                            maxLength={1}
                            keyboardType="number-pad"
                          />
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
                { isSubmitting ? "Submitting..." : "Sumbit"}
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

link: {
    fontSize: 16,
    padding: 5,
    borderWidth: 6,
    borderColor: "white",
    backgroundColor: "white",
  },

  card: {
    backgroundColor: "#EFEFEF",
    width: 350,
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#D0D0D0",
    alignItems: "center",
    marginBottom: 30,
  },



  input: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#D7C3A6",
    margin: 12,
    width: "100%",
    minHeight: 20,
  },
    label: {
    color: "#3B2A1A",
    fontWeight: "600",
    marginTop: 10,
    marginBottom: 5,
  },

  button: {
    backgroundColor: "#D7C3A6",
    borderRadius: 10,
    paddingVertical: 5,
    marginTop: -20,
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 10,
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