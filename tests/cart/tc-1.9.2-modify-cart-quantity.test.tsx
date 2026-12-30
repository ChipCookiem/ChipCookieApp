/**
 * TC-1.9.2 — Modifying quantity of item in cart
 * Preconditions: User is logged in; on cart tab; at least one line in cart.
 * Steps: Tap + once next to the first cart line.
 * Expected: That line’s quantity increases by 1 from its starting value.
 */

import React from "react";
import { render, fireEvent } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const mockCartRows = [
  {
    menu_item_id: 1,
    quantity: 2,
    menu_items: {
      id: 1,
      name: "Chocolate Chip",
      price: 3.5,
      item_image_url: null,
    },
  },
];

function mockCreateQueryBuilder(table: string) {
  const menuTerminal = Promise.resolve({ data: [], error: null });
  const cartTerminal = Promise.resolve({ data: mockCartRows, error: null });
  const defaultTerminal = Promise.resolve({ data: null, error: null });

  const builder: Record<string, unknown> = {
    select: () => builder,
    eq: () => builder,
    order: () => {
      const terminal =
        table === "menu_items"
          ? menuTerminal
          : table === "cart_items"
            ? cartTerminal
            : defaultTerminal;
      return {
        then: terminal.then.bind(terminal),
        catch: terminal.catch.bind(terminal),
        finally: terminal.finally.bind(terminal),
      };
    },
    in: () =>
      Promise.resolve({
        data: [{ id: 1, name: "Chocolate Chip", is_sold_out: false }],
        error: null,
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

jest.mock("../../src/utils/scheduleService", () => ({
  fetchClosedRulesForDate: jest.fn().mockResolvedValue([]),
  fetchOrderCountsForDay: jest.fn().mockResolvedValue({}),
  isPickupTimeAvailable: jest.fn().mockResolvedValue(true),
}));

jest.mock("react-native-gesture-handler", () => {
  const React = require("react");
  const { View } = require("react-native");
  const Swipeable = ({ children }: { children: React.ReactNode }) => (
    <View>{children}</View>
  );
  return { Swipeable, GestureHandlerRootView: View };
});

jest.mock("react-native-gesture-handler/ReanimatedSwipeable", () => {
  const React = require("react");
  const { View } = require("react-native");
  const Swipeable = ({ children }: { children: React.ReactNode }) => (
    <View>{children}</View>
  );
  return { __esModule: true, default: Swipeable };
});

jest.mock("@react-native-community/datetimepicker", () => "DateTimePicker");

import OrderScreen from "../../src/app/(tabs)/order";
import { CartProvider } from "../../src/context/CartContext";

const safeAreaMetrics = {
  insets: { top: 0, right: 0, bottom: 0, left: 0 },
  frame: { x: 0, y: 0, width: 390, height: 844 },
};

function renderCartScreen() {
  return render(
    <SafeAreaProvider initialMetrics={safeAreaMetrics}>
      <CartProvider>
        <OrderScreen />
      </CartProvider>
    </SafeAreaProvider>,
  );
}

describe("TC-1.9.2 — Modifying quantity of item in cart", () => {
  it("increments the first line quantity by 1 when + is pressed once", async () => {
    const { findByText, getAllByText } = renderCartScreen();

    await findByText("Chocolate Chip");
    await findByText("$3.50 x 2");

    const plusButtons = getAllByText("+");
    expect(plusButtons.length).toBeGreaterThanOrEqual(1);
    fireEvent.press(plusButtons[0]);

    await findByText("$3.50 x 3");
  });
});
