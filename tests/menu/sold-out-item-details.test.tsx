/**
 * Customer item details sold-out label and blocked add to cart.
 */

import React from "react";
import { Text } from "react-native";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const mockSoldOutItem = {
  id: 1,
  name: "Chocolate Chip",
  description: "Classic cookie",
  price: 3.5,
  item_image_url: "https://example.com/cookie.png",
  nutrition_label_url: null as string | null,
  is_active: true,
  is_sold_out: true,
};

function mockCreateQueryBuilder(table: string) {
  const result = Promise.resolve({
    data: table === "menu_items" ? [mockSoldOutItem] : [],
    error: null,
  });
  const builder: Record<string, unknown> = {
    select: () => builder,
    eq: () => builder,
    in: (_col: string, ids: number[]) =>
      Promise.resolve({
        data: table === "menu_items" && ids.includes(mockSoldOutItem.id)
          ? [mockSoldOutItem]
          : [],
        error: null,
      }),
    order: () => result,
    then: result.then.bind(result),
    catch: result.catch.bind(result),
    finally: result.finally.bind(result),
    upsert: () => Promise.resolve({ error: null }),
    delete: () => ({
      eq: () => ({
        eq: () => Promise.resolve({ error: null }),
      }),
    }),
  };

  return builder;
}

jest.mock("@/lib/supabase", () => ({
  getSessionSafe: jest.fn().mockResolvedValue({
    data: { session: { user: { id: "test-user-id" } } },
  }),
  supabase: {
    from: jest.fn((table: string) => mockCreateQueryBuilder(table)),
    auth: {
      onAuthStateChange: jest.fn(() => ({
        data: { subscription: { unsubscribe: jest.fn() } },
      })),
    },
  },
}));

jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn() },
  useLocalSearchParams: () => ({ id: "1" }),
}));

import ItemDetails from "../../src/app/(tabs)/menu/itemDetails";
import { CartProvider, useCart } from "../../src/context/CartContext";

const safeAreaMetrics = {
  insets: { top: 0, right: 0, bottom: 0, left: 0 },
  frame: { x: 0, y: 0, width: 390, height: 844 },
};

function CartSnapshot() {
  const { totalCount } = useCart();
  return <Text testID="cart-total-count">{totalCount}</Text>;
}

describe("Customer item details sold out", () => {
  it("shows Sold out and does not add the item to the cart", async () => {
    const { findByText, getAllByText, getByTestId } = render(
      <SafeAreaProvider initialMetrics={safeAreaMetrics}>
        <CartProvider>
          <ItemDetails />
          <CartSnapshot />
        </CartProvider>
      </SafeAreaProvider>,
    );

    expect(await findByText("Chocolate Chip")).toBeTruthy();
    expect((await findByText("Classic cookie"))).toBeTruthy();
    expect(getAllByText("Sold out").length).toBeGreaterThanOrEqual(1);

    fireEvent.press(getAllByText("+")[0]);
    fireEvent.press(getAllByText("Sold out")[getAllByText("Sold out").length - 1]);

    await waitFor(() => {
      expect(getByTestId("cart-total-count").props.children).toBe(0);
    });
  });
});
