/**
 * TC-2.7.1 — User menu: menu items are fetched and displayed (no DB error).
 */
import { render, waitFor } from "@testing-library/react-native";
import React from "react";
import MenuScreen from "@/src/app/(tabs)/menu/index";
import { CartProvider } from "@/src/context/CartContext";

const mockDisplayMenuRow = {
  id: 10,
  name: "Sugar Dot Cookie",
  description: "Small and sweet",
  price: 2.25,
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
                  Promise.resolve({ data: [mockDisplayMenuRow], error: null }),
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

describe("User menu — TC-2.7.1 (menu items display)", () => {
  test("loads menu items from Supabase and shows them on the menu screen", async () => {
    const { getByText, queryByText } = render(
      <CartProvider>
        <MenuScreen />
      </CartProvider>,
    );

    expect(getByText("Menu")).toBeTruthy();

    await waitFor(() => {
      expect(queryByText("Loading menu...")).toBeNull();
    });

    expect(getByText("Sugar Dot Cookie")).toBeTruthy();
    expect(getByText("Small and sweet")).toBeTruthy();
    expect(queryByText("Unable to load menu items.")).toBeNull();
  });
});
