/**
 * Customer sold-out behavior
 * Expected: Sold-out items stay visible and labeled; they cannot be added to the cart.
 * Available items can still be added.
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
    is_sold_out: true,
  },
  {
    id: 2,
    name: "Oatmeal Raisin",
    description: "Chewy cookie",
    price: 3,
    item_image_url: undefined as string | undefined,
    nutrition_label_url: undefined as string | undefined,
    is_active: true,
    is_sold_out: false,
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
    in: (_col: string, ids: number[]) =>
      Promise.resolve({
        data: mockMenuRows.filter((row) => ids.includes(row.id)),
        error: null,
      }),
    order: () => ({
      then: terminal.then.bind(terminal),
      catch: terminal.catch.bind(terminal),
      finally: terminal.finally.bind(terminal),
    }),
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

describe("Customer sold-out menu", () => {
  it("shows Sold out on the sold-out item and still lists it", async () => {
    const { findByText, getAllByText } = renderMenuWithCart();

    expect(await findByText("Chocolate Chip")).toBeTruthy();
    expect(await findByText("Oatmeal Raisin")).toBeTruthy();
    expect(getAllByText("Sold out").length).toBeGreaterThanOrEqual(1);
  });

  it("blocks add to cart for a sold-out item", async () => {
    const { findByText, getAllByText, queryByTestId, getByTestId } =
      renderMenuWithCart();

    await findByText("Chocolate Chip");

    const plusButtons = getAllByText("+");
    fireEvent.press(plusButtons[0]);

    const soldOutButtons = getAllByText("Sold out");
    fireEvent.press(soldOutButtons[soldOutButtons.length - 1]);

    await waitFor(() => {
      expect(getByTestId("cart-total-count").props.children).toBe(0);
    });
    expect(queryByTestId("cart-qty-1")).toBeNull();
  });

  it("still adds an available item to the cart", async () => {
    const { findByText, getAllByText, getByText, getByTestId } =
      renderMenuWithCart();

    await findByText("Oatmeal Raisin");

    const plusButtons = getAllByText("+");
    fireEvent.press(plusButtons[1]);
    fireEvent.press(getByText("Add to cart"));

    await waitFor(() => {
      expect(getByTestId("cart-qty-2").props.children).toBe(1);
    });
    expect(getByTestId("cart-total-count").props.children).toBe(1);
  });
});
