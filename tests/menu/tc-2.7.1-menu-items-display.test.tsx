/**
 * TC-2.7.1 — Menu items display
 * Preconditions: User is logged in; at least one menu item exists in the database.
 * Steps: Open the Menu screen (same surface as the Menu tab).
 * Expected: Menu item(s) render; no database error message is shown.
 */

import React from "react";
import { render } from "@testing-library/react-native";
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
import { supabase } from "@/lib/supabase";

const safeAreaMetrics = {
  insets: { top: 0, right: 0, bottom: 0, left: 0 },
  frame: { x: 0, y: 0, width: 390, height: 844 },
};

function renderMenuScreen() {
  return render(
    <SafeAreaProvider initialMetrics={safeAreaMetrics}>
      <CartProvider>
        <MenuScreen />
      </CartProvider>
    </SafeAreaProvider>,
  );
}

describe("TC-2.7.1 — Menu items display", () => {
  it("shows menu item(s) after load and does not show a database error state", async () => {
    const { findByText, queryByText } = renderMenuScreen();

    expect(await findByText("Menu")).toBeTruthy();
    expect(await findByText("Chocolate Chip")).toBeTruthy();
    expect(await findByText("Classic cookie")).toBeTruthy();

    expect(queryByText("Unable to load menu items.")).toBeNull();

    expect(supabase.from).toHaveBeenCalledWith("menu_items");
  });
});
