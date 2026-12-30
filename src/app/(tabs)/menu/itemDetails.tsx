import { isSoldOut } from '@/lib/soldOut';
import { supabase } from '@/lib/supabase';
import { capitalize, formatPrice } from '@/lib/textFormatting';
import { CartItem, useCart } from '@/src/context/CartContext';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MenuItemRow } from '.';

export default function ItemDetails() {
  const { id } = useLocalSearchParams();
  const [item, setItem] = useState<MenuItemRow | null>(null);
  const [quantity, setQuantity] = useState<number>(0);
  const { addItems } = useCart();

  const handlebutton = async () => {
    if (!item) return;

    if (isSoldOut(item.is_sold_out)) {
      Alert.alert("Sold out", `${item.name} is sold out and cannot be added to the cart.`);
      return;
    }

    const cartItem: CartItem = {
      id: item.id,
      name: item.name,
      price: item.price,
      item_image_url: item.item_image_url ?? null,
      quantity: quantity,
    }

    const added = await addItems([cartItem]);
    if (added) {
      setQuantity(0);
    }
  }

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

  if (!item) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.topBar}>
          <Pressable
            style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.7 }]}
            onPress={() => router.back()}
            hitSlop={12}
          >
            <Ionicons name="arrow-back" size={24} color="#6B3F1D" />
          </Pressable>
          <Text style={styles.topBarTitle}>Cookie details</Text>
          <View style={styles.backBtn} />
        </View>
        <View style={styles.loadingWrap}>
          <Text style={styles.loadingText}>Loading item...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.topBar}>
        <Pressable
          style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.7 }]}
          onPress={() => router.back()}
          hitSlop={12}
        >
          <Ionicons name="arrow-back" size={24} color="#6B3F1D" />
        </Pressable>
        <Text style={styles.topBarTitle}>Cookie details</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <Image style={styles.productImage} src={item.item_image_url} alt='No item image found' />

        <View style={styles.header}>
          <Text style={styles.headerText}>{capitalize(item.name)}</Text>
          <Text style={styles.price}>${formatPrice(item.price)}</Text>
          {isSoldOut(item.is_sold_out) ? (
            <Text style={styles.soldOutLabel}>Sold out</Text>
          ) : null}

          <View style={styles.purchaseRow}>
            <View style={styles.stepper}>
              <Pressable
                style={({ pressed }) => [
                  styles.stepperButton,
                  pressed && { opacity: 0.75 },
                  (quantity === 0 || isSoldOut(item.is_sold_out)) && styles.stepperButtonDisabled,
                ]}
                onPress={() => setQuantity((prev) => Math.max(0, prev - 1))}
                disabled={quantity === 0 || isSoldOut(item.is_sold_out)}
              >
                <Text style={styles.stepperText}>-</Text>
              </Pressable>

              <Text style={styles.quantity}>{quantity}</Text>

              <Pressable
                style={({ pressed }) => [
                  styles.stepperButton,
                  pressed && { opacity: 0.75 },
                  isSoldOut(item.is_sold_out) && styles.stepperButtonDisabled,
                ]}
                onPress={() => setQuantity((prev) => prev + 1)}
                disabled={isSoldOut(item.is_sold_out)}
              >
                <Text style={styles.stepperText}>+</Text>
              </Pressable>
            </View>

            <Pressable
              style={[
                styles.addToCart,
                (quantity === 0 || isSoldOut(item.is_sold_out)) && styles.addToCartDisabled,
              ]}
              onPress={handlebutton}
              disabled={quantity === 0 || isSoldOut(item.is_sold_out)}
            >
              <Text style={styles.addToCartText}>
                {isSoldOut(item.is_sold_out) ? "Sold out" : "Add to cart"}
              </Text>
            </Pressable>
          </View>
        </View>
        {/* end header */}

        <View style={styles.descriptionCard}>
          <Text style={styles.descriptionTitle}>Description</Text>
          <Text style={styles.description}>{item.description}</Text>
        </View>

        {/* show nutrition label button */}
        <Pressable
          style={styles.button}
          onPress={() =>
            router.push({
              pathname: '/menu/fullScreenImage',
              params: {
                itemId: String(item.id),
                uri: item.nutrition_label_url,
                cookieName: item.name,
              },
            })
          }
        >
          <Text style={styles.buttonText}>Show nutrition label</Text>
        </Pressable>

        <Pressable
            style={({ pressed }) => [styles.button, pressed && { opacity: 0.85 }]}
            onPress={() => router.push("/cookiereviews" as any)}
          >
            <Text style={styles.buttonText}>Reviews</Text>
          </Pressable>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFBF7',
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#D7C3A6",
    backgroundColor: "#FFFBF7",
  },
  backBtn: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  topBarTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#3B2A1A",
  },
  loadingWrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: 15,
    color: "#7A6A5A",
  },
  header: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: '#F3E7D3',
  },
  headerText: {
    fontWeight: "800",
    fontSize: 22,
    lineHeight: 29,
    letterSpacing: 0.2,
    color: "#2F1E12",
    marginBottom: 4,
  },
  productImage: {
    width: '100%',
    height: 205,
  }, 
  price: {
    paddingTop: 2,
    fontSize: 24,
    fontWeight: '700',
    color: "#2F1E12",
  },
  soldOutLabel: {
    marginTop: 6,
    fontSize: 16,
    fontWeight: "900",
    color: "#9B2C2C",
  },
  purchaseRow: {
    marginTop: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  descriptionTitle: {
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 0.3,
    textTransform: "uppercase",
    color: "#6B3F1D",
    marginBottom: 6,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    color: "#3B2A1A",
    fontWeight: "500",
  },
  descriptionCard: {
    marginHorizontal: 15,
    marginTop: 10,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E7D7C2",
    padding: 14,
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E6D8C4",
    borderRadius: 10,
    padding: 4,
  },
  stepperText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "800",
  },
  stepperButton: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#6B3F1D',
    alignItems: "center",
    justifyContent: "center",
  },
  stepperButtonDisabled: {
    backgroundColor: "#B8A690",
  },
  quantity: {
    minWidth: 30,
    textAlign: "center",
    fontSize: 14,
    fontWeight: "700",
    color: "#3B2A1A",
  },
  addToCart: {
    backgroundColor: "#6B3F1D",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
    minWidth: 130,
    alignItems: "center",
    justifyContent: "center",
  },
  addToCartDisabled: {
    backgroundColor: "#B8A690",
  },
  addToCartText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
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
    fontSize: 18,
    fontWeight: "700",
  },
});