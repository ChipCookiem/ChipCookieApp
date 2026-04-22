/**
 * TC-1.9.3 — Menu item searching
 * Preconditions: Logged-in user on menu; multiple items loaded.
 * Steps: Enter "cookie" in the search field.
 * Expected: Only items whose names contain "cookie" are shown.
 */

import React from "react";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const mockMenuRows = [
  {
    id: 1,
    name: "Chocolate Chip Cookie",
    description: "With chips",
    price: 3.5,
    item_image_url: undefined as string | undefined,
    nutrition_label_url: undefined as string | undefined,
    is_active: true,
  },
  {
    id: 2,
    name: "Fudge Brownie",
    description: "No search match",
    price: 4,
    item_image_url: undefined as string | undefined,
    nutrition_label_url: undefined as string | undefined,
    is_active: true,
  },
  {
    id: 3,
    name: "Oatmeal Raisin Cookie",
    description: "Chewy",
    price: 3,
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
import { CartProvider } from "../../src/context/CartContext";

const safeAreaMetrics = {
  insets: { top: 0, right: 0, bottom: 0, left: 0 },
  frame: { x: 0, y: 0, width: 390, height: 844 },
};

describe("TC-1.9.3 — Menu item searching", () => {
  it('after typing "cookie", only matching item names are visible', async () => {
    const { findByText, getByPlaceholderText, queryByText } = render(
      <SafeAreaProvider initialMetrics={safeAreaMetrics}>
        <CartProvider>
          <MenuScreen />
        </CartProvider>
      </SafeAreaProvider>,
    );

    await findByText("Fudge Brownie");
    await findByText("Chocolate Chip Cookie");

    fireEvent.changeText(getByPlaceholderText("Search by item name"), "cookie");

    await waitFor(() => {
      expect(queryByText("Fudge Brownie")).toBeNull();
    });

    expect(queryByText("Chocolate Chip Cookie")).not.toBeNull();
    expect(queryByText("Oatmeal Raisin Cookie")).not.toBeNull();
  });
});
