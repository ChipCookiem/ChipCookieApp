/**
 * TC-1.9.1 — User menu: add item to cart (quantity 2).
 *
 * Preconditions: signed-in user, menu screen with ≥1 item (simulated via Supabase mock).
 */
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import React from "react";
import { Text, View } from "react-native";
import MenuScreen from "@/src/app/(tabs)/menu/index";
import { CartProvider, useCart } from "@/src/context/CartContext";

const MOCK_MENU_ITEM = {
  id: 1,
  name: "Chocolate Chip",
  description: "Classic cookie",
  price: 3.5,
  item_image_url: undefined as string | undefined,
  nutrition_label_url: undefined as string | undefined,
  is_active: true,
};

jest.mock("expo-router", () => ({
  router: {
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
  },
}));

jest.mock("@/lib/supabase", () => ({
  getSessionSafe: jest.fn().mockResolvedValue({
    data: {
      session: { user: { id: "test-user-id", email: "shopper@example.com" } },
    },
  }),
  supabase: {
    auth: {
      onAuthStateChange: jest.fn(() => ({
        data: { subscription: { unsubscribe: jest.fn() } },
      })),
    },
    from: jest.fn((table: string) => {
      if (table === "menu_items") {
        return {
          select: jest.fn(() => ({
            eq: jest.fn(() => ({
              eq: jest.fn(() => ({
                order: jest.fn(() =>
                  Promise.resolve({ data: [MOCK_MENU_ITEM], error: null }),
                ),
              })),
            })),
          })),
        };
      }
      if (table === "cart_items") {
        return {
          select: jest.fn(() => ({
            eq: jest.fn(() => ({
              order: jest.fn(() =>
                Promise.resolve({ data: [], error: null }),
              ),
            })),
          })),
          upsert: jest.fn(() => Promise.resolve({ error: null })),
          delete: jest.fn(() => ({
            eq: jest.fn(() => ({
              eq: jest.fn(() => Promise.resolve({ error: null })),
            })),
          })),
        };
      }
      return {};
    }),
  },
}));

function CartProbe() {
  const { items, totalCount } = useCart();
  const first = items[0];
  return (
    <View>
      <Text testID="cart-total-count">{totalCount}</Text>
      {first ? (
        <>
          <Text testID="cart-first-item-name">{first.name}</Text>
          <Text testID="cart-first-item-qty">{first.quantity}</Text>
        </>
      ) : null}
    </View>
  );
}

function MenuWithCart() {
  return (
    <CartProvider>
      <MenuScreen />
      <CartProbe />
    </CartProvider>
  );
}

describe("User menu — add to cart", () => {
  jest.setTimeout(20_000);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("adds first menu item with quantity 2 after two + taps and Add to cart", async () => {
    const { getByText, getAllByText, getByTestId } = render(<MenuWithCart />);

    await waitFor(() => {
      expect(getByText(MOCK_MENU_ITEM.name)).toBeTruthy();
    });

    const plusButtons = getAllByText("+");
    expect(plusButtons.length).toBeGreaterThanOrEqual(1);
    fireEvent.press(plusButtons[0]!);
    fireEvent.press(plusButtons[0]!);

    fireEvent.press(getByText("Add to cart"));

    await waitFor(() => {
      expect(getByTestId("cart-total-count")).toHaveTextContent("2");
      expect(getByTestId("cart-first-item-qty")).toHaveTextContent("2");
      expect(getByTestId("cart-first-item-name")).toHaveTextContent(
        MOCK_MENU_ITEM.name,
      );
    });
  });
});
