import { supabase } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const theme = { bg: "#FFFBF7", border: "#D7C3A6", primary: "#6B3F1D", text: "#3B2A1A" };

  const KeyboardAvoidingComponent = () => {
    const [feedback, setFeedback] = useState("");
    const [submitFeedback, setSubmitFeedback] = useState("");
    const [isSubmittingFeedback, setisSubmittingFeedback] = useState (false);
    const [val, setVal] = useState("");
    const [help, setHelp] = useState<any[]>([]);

    
  


  const handleSubmitFeedback = async () => {


  

  const WordCount = feedback.trim()==="" ? 0: feedback.trim().split(/\s+/).length;


      if(WordCount<5){
      Alert.alert("You must type a minimum of 5 words.")
      return;

      }

      if(WordCount>=50){
      Alert.alert("You can type a maxiumum of 6 words.")
      return;

      }
      setisSubmittingFeedback(true);

    const { data: {user } }=await supabase.auth.getUser();

    if (!user){
      Alert.alert("You must be logged in to sumbit feedback.");
      return;
    }
    const {error} = await supabase 
      .from("help_feedback")
      .insert([
        {message: feedback,
          user_id: user.id,
          email: user.email,
        }
      ]);
      if(error){
        console.log("Error submitting feedback", error);
        Alert.alert("Error sumbitting feedback. Please try again later");
      }
        else{
          Alert.alert("Feedback submitted!");
          setFeedback("")
        }
      };




    const handleDelete = async (id: any)=>{
  const {error} = await supabase
    .from("help_feedback")
    .delete()
    .eq("id", id);

    if(error){
      console.log("Error marking as complete.", error);
    }else {
    setHelp((prevHelp)=>prevHelp.filter((item)=>item.id !==id));
    }
  }
  
      useEffect(()=>{
        const fetchHelp= async ()=> {
        
        const {data: {user}}= await supabase.auth.getUser();

        if (!user){
          <Text>No Status to show.</Text>
          return;
        }
        const {data, error}: {data: any, error: any}=await supabase
             .from("help_feedback")
             .select("*")
             .eq ("user_id", user.id)
     
             if (error){
              console.log("Error fetching feedback", error);
             } else {
                 setHelp(data);
             }
     };
     fetchHelp();
    }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }} edges={["top"]}>
      <View style={styles.topBar}>
        <Pressable
          style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.7 }]}
          onPress={() => router.replace("/(tabs)/account")}
          hitSlop={12}
        >
          <Ionicons name="arrow-back" size={24} color={theme.primary} />
        </Pressable>



        <Text style={styles.topBarTitle}>Help</Text>
        <View style={styles.backBtn} />
      </View>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1, backgroundColor: theme.bg }}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{ paddingBottom: 300, alignItems: "center" }}
            keyboardShouldPersistTaps="handled"
          >
            <View style={{ width: "100%", alignItems: "center" }}>

              <View style={styles.card1}>
                <Text style={styles.title}>Help Center</Text>
                <Text style={styles.subtext}>At ChipCookie we are always here to help!</Text>
              </View>

    <View style={styles.FAQcard}>
      <Text style={styles.subtitle}>Frequently asked questions</Text>
      <Text style={styles.subtitletwo}>Q: Are your cookies fresh?</Text>
      <Text style={styles.questiontext}>At ChipCookie we bake to order meaning no cookies will be baked till you order. This also ensures no cookie goes unloved!</Text>
      <Text style={styles.subtitletwo}>Q: Can I change my pickup date or time?</Text>
      <Text style={styles.questiontext}>At ChipCookie we are here to help you in anyway. Please contant Chipcookie@gmail.com for more help.</Text>
    </View>

    <View style={styles.bottomcard}>
      <Text style={styles.feedbacktitle}>Want to ask a question or leave some feedback?</Text>
      <Text style={styles.subtext}>Let us know below!</Text>
      
       <Text style={styles.labeltop}>Feedback</Text>
              <TextInput
                style={styles.input}
                placeholder="Type here"
                placeholderTextColor="#7A6A5A"
                value={feedback}
                onChangeText={setFeedback}
                numberOfLines={4}
                maxLength={50}
                multiline={true}
              />


        <View>
          
          
          <Text style={{ textAlign: 'center'}}>  Word count: {feedback.trim()==="" ? 0: feedback.trim().split(/\s+/).length}{'\n'}</Text>

          <Text style={{ textAlign: 'center'}}> 
          A minimum of 5 words is required {'\n'} and a maximum of 50 words.</Text>

          <TextInput value={val}onChangeText={(handleSubmitFeedback)} />


        </View>


        <Pressable
           style={({ pressed }) => [styles.button, pressed && { opacity: 0.85 }]}
           onPress={handleSubmitFeedback}
                              >
          <Text style={styles.labelone}>
          { isSubmittingFeedback ? "Submit" : "Submit"}
           </Text>
           </Pressable>
      
    </View>

    <View style={styles.statuscard}>
    
      <Text style={styles.title}> Status </Text> 

       {help.map((f: any) => (   
      
          <View key={f.id} style={{marginBottom: 12, padding: 8, borderWidth: 0, borderRadius: 20, backgroundColor: "#F3E7D3"}}>  
      
          <Text>Your message: {f.message}</Text>
          <Text>Reply: {f.reply_message}</Text>
          
          <Pressable
      style={styles.button}
      onPress={()=>handleDelete(f.id)}
      
        >
      <Text style={{color: "white", fontWeight: "600"}}>Delete</Text>
      </Pressable>
      
          </View>
           ))}
      
    </View>

    
    <Text style={styles.subtextbottom}>Fresh cookies. Fast pickup.{'\n'} ChipCookie.</Text>

    </View>
            </ScrollView>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </SafeAreaView>
  );
};

export default KeyboardAvoidingComponent;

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
    fontSize: 20,
    fontWeight: "700",
    color: theme.text,
  },
  view: {
    backgroundColor: theme.bg,
    justifyContent: "flex-start",
  },
  title: {
    fontSize: 26,
    fontWeight: 800,
    color: "#3B2A1A",
  }, 

  subtext: {
    alignItems: 'center',
    fontSize: 14,
    marginBottom: 10,
    textAlign: 'center',
    color: "#7A6A5A",
  },

  card: {
    backgroundColor: "#f7efe3ff",
    width: "85%",
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#D0D0D0",
    alignItems: "center",
  },

  subsection: {
    alignItems: 'flex-start',
    width: '100%'
  },

  feedbacktitle: {
    fontSize: 20,
    color: 'black',
    textAlign: 'center',
    marginTop: 0,
    marginLeft: 15,
    fontWeight: 700
  },

  subtitle: {
    fontSize: 20,
    color: 'black',
    textAlign: 'left',
    marginTop: 0,
    marginLeft: 15,
    fontWeight: 700
  },
  subtitletwo: {
    fontSize: 18,
    color: 'black',
    textAlign: 'left',
    marginTop: 15,
    marginLeft: 15,
  },
  
   questiontext: {
    fontSize: 12,
    color: 'black',
    textAlign: 'left',
    marginTop: 15,
    marginLeft: 15,
  },

  bottomcard: {
    backgroundColor: "#f7efe3ff",
    width: "90%",
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#D0D0D0",
    alignItems: "center",
    marginTop: 50,
    marginBottom: 20,
  },

  label: {
    color: "#ffffffff",
    fontWeight: "600",
    marginTop: 10,
    marginBottom: 4,
  },
  
  input: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#D7C3A6",
    margin: 12,
    width: "100%",
    minHeight: 80,
  },

  button: {
    backgroundColor: "#6B3F1D",
    borderRadius: 10,
    paddingVertical: 5,
    marginTop: 18,
    alignItems: "center",
    paddingHorizontal: 20,
  },

    subtextbottom: {
    alignItems: 'center',
    fontSize: 12,
    marginBottom: 10,
    textAlign: 'center',
    fontWeight: 700,
  },

   FAQcard: {
    backgroundColor: "#f7efe3ff",
    width: "93%",
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#D0D0D0",
    alignItems: "center",
    marginTop: 0,
  },

    card1: {
    
    width: "100%",
    padding: 18,
    borderRadius: 18,
    borderWidth: 0,
    borderColor: "#D0D0D0",
    alignItems: "flex-start",
    marginTop: 0,
  },


  labeltop: {
    color: "black",
    fontWeight: "600",
    marginTop: 10,
    marginBottom: 4,
  },

   statuscard: {
    backgroundColor: "#f7efe3ff",
    width: "93%",
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#D0D0D0",
    alignItems: "center",
    marginTop: 50,
    marginBottom: 20,
  },

  labelstatus: {
    color: "black",
  },
  labelone: {
    color: "#FFF",
    fontWeight: "700",
    marginTop: 10,
    marginBottom: 6,

  },

  header: { marginBottom: 24 },

});