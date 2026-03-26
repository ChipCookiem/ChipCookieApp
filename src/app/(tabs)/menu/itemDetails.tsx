import { supabase } from '@/lib/supabase';
import { capitalize, formatPrice } from '@/lib/textFormatting';
import { CartItem, useCart } from '@/src/context/CartContext';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { MenuItemRow } from '.';

export default function itemDetails() {
  const { id } = useLocalSearchParams();
  const [item, setItem] = useState<MenuItemRow | null>(null);
  const [quantity, setQuantity] = useState<number>(0);
  const { addItems } = useCart();

  const handleAddToCart = () => {
    if (!item) return;

    //convert the menu item object to a cart item object
    const cartItem: CartItem = {
      id: item.id,
      name: item.name,
      price: item.price,
      item_image_url: item.item_image_url ?? null,
      quantity: quantity,
    }

    addItems([cartItem]);
    setQuantity(0);
  }

  //fetch the specified item from the database
  const loadItem = async () => {
    const { data, error } = await supabase
    .from('menu_items')
    .select()
    .eq('id', id);

    if (data) {
      setItem(data[0]);
    }
  }

  useEffect(() => {
    loadItem();
  }, []);

  //error handling UI
  if (!item) {
    return (
      <View>
        <Text>Error loading item</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Image style={styles.productImage} src={item.item_image_url} alt='No item image found' />

      <View style={styles.header}>
        <Text style={styles.headerText}>{capitalize(item.name)}</Text>

        {/* add to cart handling */}
        <View style={styles.stepper}>

          {/* minus button */}
          <Pressable
            style={({ pressed }) => [
              styles.stepperButton,
              pressed && { opacity: 0.75 },
              quantity === 0 && styles.stepperButtonDisabled,
            ]}
            onPress={() => setQuantity(quantity -1)}
            disabled={quantity === 0}
          >
            <Text style={styles.stepperText}>-</Text>
          </Pressable>

          <Text style={styles.quantity}>{quantity}</Text>

          {/* plus button */}
          <Pressable
            style={({ pressed }) => [
              styles.stepperButton,
              pressed && { opacity: 0.75 },
            ]}
            onPress={() => setQuantity(quantity + 1)}
          >
            <Text style={styles.stepperText}>+</Text>
          </Pressable>
        </View> 
        {/* end stepper */}

        <Text style={styles.price}>${formatPrice(item.price)}</Text>
        
        {/* add to cart button */}
        <Pressable style={[styles.button, styles.addToCart]} onPress={() => handleAddToCart()}>
            <Text style={styles.buttonText}>Add to cart</Text>
        </Pressable>
      </View> 
      {/* end header */}

      <Text style={styles.description}>{item.description}</Text>

      {/* show nurition label button */}
      <Pressable style={styles.button} onPress={() => router.push({pathname: '/menu/fullScreenImage', params: {uri: item.nutrition_label_url}})}>
        <Text style={styles.buttonText}>Show nutrition label</Text>
      </Pressable>

      {/* show reviews */}
      <Pressable 
        style={({ pressed }) => [styles.button, pressed && { opacity: 0.85 }]}
        onPress={() => router.push("/cookiereviews")}
      >
        <Text style={styles.buttonText}>Reviews</Text>
      </Pressable>

    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  header: {
    padding: 10,
    backgroundColor: '#F3E7D3',
    paddingBottom: 20,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  headerText: {
    fontWeight: "700",
    fontSize: 40,
    width: '45%',
  },
  productImage: {
    width: '100%',
    height: '30%'
  }, 
  price: {
    paddingVertical: 10,
    fontSize: 25,
    width: '50%',
    marginTop: 5,
    fontWeight: '400'
  },
  description: {
    fontSize: 20,
    padding: 15
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 'auto',
    marginRight: 10,
  },
  stepperText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "800",
  },
  stepperButton: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: '#6B3F1D',
    alignItems: "center",
    justifyContent: "center",
  },
  stepperButtonDisabled: {
    backgroundColor: "#B8A690",
  },
  addToCart: {
    marginLeft: 'auto',
    marginRight: 10,
    marginTop: 5,
  },
  quantity: {
    width: 30,
    textAlign: "center",
    fontSize: 14,
    fontWeight: "700",
    color: "#3B2A1A",
  },
  button: {
    backgroundColor: "#6B3F1D",
    borderRadius: 10,
    paddingHorizontal: 8,
    justifyContent: 'center',
    padding: 15,
    alignItems: "center",
    marginHorizontal: 15,
    marginTop: 10,
  },
  buttonText: {
    color: 'white',
    fontSize: 18
  },
});