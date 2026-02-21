import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableHighlight, View } from 'react-native';


export default function Reviews(){

 const OptionButton = ({
  id, text, onPress}: any) => {


 

  const[selected, setSelected]= useState(false);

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
      <TouchableHighlight style={buttonStyle} 
      onPress={onSelect} 
      underlayColor='#65898D33' > 
      <Text style={buttonTextStyle}>Fast Pickup</Text> 
      </TouchableHighlight>
       <TouchableHighlight style={buttonStyle} 
       onPress={onSelect} 
       underlayColor='#65898D33' > 
       <Text style={buttonTextStyle}>Fresh Cookies</Text> 
       </TouchableHighlight> 
       <TouchableHighlight style={buttonStyle} 
       onPress={onSelect} 
       underlayColor='#65898D33' > 
       <Text style={buttonTextStyle}>Friendly Service</Text> 
       </TouchableHighlight>
       <TouchableHighlight style={buttonStyle} 
       onPress={onSelect} 
       underlayColor='#65898D33' > 
       <Text style={buttonTextStyle}>Easy to order</Text> 
       </TouchableHighlight>
       </View>
    );
    };
const [feedback, setFeedback] = useState("");
return(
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
                            value={feedback}
                            onChangeText={setFeedback}
                            numberOfLines={1}
                            maxLength={50}
                          />
        </View>

        <View style={styles.card}>
          <Text style={styles.subtext}>Out of 5 stars what would you rate your order? </Text>
             <TextInput
                            style={styles.input}
                            placeholder="Type here"
                            placeholderTextColor="#7A6A5A"
                            value={feedback}
                            onChangeText={setFeedback}
                            numberOfLines={1}
                            maxLength={50}
                            multiline={true}
                          />
        </View>
      </View>



       </View>
      );
    }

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
    marginBottom: 12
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
    width: "85%",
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