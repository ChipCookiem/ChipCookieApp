/**
 * TC-1.9.1 — Adding item to cart
 * Preconditions: User is logged in; on menu; at least one menu item exists.
 * Steps: Tap + twice on the first item; tap Add to cart.
 * Expected: Cart holds exactly two of the chosen item (same id/name).
 */

import React from "react";
import { Text } from "react-native";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const mockMenuRows = [
  {
    id: 1,
    name: "Chocolate Chip",
    description: "Classic cookie",
    price: 3.5,
    item_image_url: undefined as string | undefined,
    nutrition_label_url: undefined as string | undefined,
    is_active: true,
  },
];

function mockCreateQueryBuilder(table: string) {
  const terminal = Promise.resolve(
    table === "menu_items"
      ? { data: mockMenuRows, error: null }
      : { data: [], error: null },
  );

  const builder: Record<string, unknown> = {
    select: () => builder,
    eq: () => builder,
    order: () => ({
      then: terminal.then.bind(terminal),
      catch: terminal.catch.bind(terminal),
      finally: terminal.finally.bind(terminal),
    }),
    in: () => Promise.resolve({ data: mockMenuRows, error: null }),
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
  router: {
    push: jest.fn(),
    replace: jest.fn(),
  },
}));

import MenuScreen from "../../src/app/(tabs)/menu/index";
import { CartProvider, useCart } from "../../src/context/CartContext";

const safeAreaMetrics = {
  insets: { top: 0, right: 0, bottom: 0, left: 0 },
  frame: { x: 0, y: 0, width: 390, height: 844 },
};

function CartSnapshot() {
  const { items, totalCount } = useCart();
  return (
    <>
      {items.map((line) => (
        <Text key={line.id} testID={`cart-qty-${line.id}`}>
          {line.quantity}
        </Text>
      ))}
      <Text testID="cart-total-count">{totalCount}</Text>
    </>
  );
}

function renderMenuWithCart() {
  return render(
    <SafeAreaProvider initialMetrics={safeAreaMetrics}>
      <CartProvider>
        <MenuScreen />
        <CartSnapshot />
      </CartProvider>
    </SafeAreaProvider>,
  );
}

describe("TC-1.9.1 — Adding item to cart", () => {
  it("after two + taps and Add to cart, cart holds quantity 2 for the first menu item", async () => {
    const { getByText, getAllByText, getByTestId } = renderMenuWithCart();

    await waitFor(() => {
      expect(getByText("Chocolate Chip")).toBeTruthy();
    });

    const plusButtons = getAllByText("+");
    expect(plusButtons.length).toBeGreaterThanOrEqual(1);
    fireEvent.press(plusButtons[0]);
    fireEvent.press(plusButtons[0]);

    fireEvent.press(getByText("Add to cart"));

    await waitFor(() => {
      expect(getByTestId("cart-qty-1").props.children).toBe(2);
    });

    expect(getByTestId("cart-total-count").props.children).toBe(2);
  });
});
