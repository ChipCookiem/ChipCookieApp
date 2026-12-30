/**
 * Checkout confirmation shows the payment details loaded from saved settings.
 */

import React from "react";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const TEST_USER_ID = "test-user-id";
const mockLoadPaymentSettings = jest.fn();

jest.mock("@/lib/paymentSettings", () => ({
  DEFAULT_PAYMENT_SETTINGS: {
    zelle: "3135028554",
    cashapp: "$chipcookiem",
  },
  loadPaymentSettings: (...args: unknown[]) => mockLoadPaymentSettings(...args),
}));

jest.mock("@/lib/notifications", () => ({
  notifyAdminsOfNewOrder: jest.fn().mockResolvedValue(undefined),
}));

jest.mock("../../src/utils/scheduleService", () => ({
  isPickupTimeAvailable: jest.fn().mockResolvedValue(true),
}));

jest.mock("../../src/components/UserPickupScheduler", () => {
  const React = require("react");
  const { Pressable, Text } = require("react-native");
  return function MockSchedulePicker({
    onChange,
  }: {
    onChange: (value: Date) => void;
  }) {
    return (
      <Pressable onPress={() => onChange(new Date("2026-12-30T19:00:00.000Z"))}>
        <Text>Pick time</Text>
      </Pressable>
    );
  };
});

jest.mock("react-native-gesture-handler/ReanimatedSwipeable", () => {
  const React = require("react");
  const { View } = require("react-native");
  return {
    __esModule: true,
    default: ({ children }: { children: React.ReactNode }) => (
      <View>{children}</View>
    ),
  };
});

jest.mock("../../src/context/CartContext", () => ({
  useCart: () => ({
    items: [
      {
        id: 1,
        name: "Chocolate Chip",
        price: 3.5,
        item_image_url: null,
        quantity: 4,
      },
    ],
    totalCount: 4,
    totalPrice: 14,
    setItemQuantity: jest.fn(),
    clearCart: jest.fn().mockResolvedValue(undefined),
    refresh: jest.fn(),
    notifyOrderPlaced: jest.fn(),
  }),
}));

jest.mock("@/lib/supabase", () => ({
  getSessionSafe: jest.fn().mockResolvedValue({
    data: { session: { user: { id: TEST_USER_ID, user_metadata: {} } } },
  }),
  supabase: {
    from: jest.fn((table: string) => {
      if (table === "orders") {
        return {
          insert: (row: Record<string, unknown>) => ({
            select: () => ({
              single: () =>
                Promise.resolve({
                  data: { id: 11, order_number: "4242", ...row },
                  error: null,
                }),
            }),
          }),
        };
      }
      if (table === "order_items") {
        return {
          insert: () => Promise.resolve({ error: null }),
        };
      }
      return {
        select: () => ({
          eq: () => ({
            maybeSingle: () => Promise.resolve({ data: null, error: null }),
          }),
        }),
      };
    }),
    auth: {
      onAuthStateChange: jest.fn(() => ({
        data: { subscription: { unsubscribe: jest.fn() } },
      })),
    },
  },
}));

import OrderScreen from "../../src/app/(tabs)/order";

const safeAreaMetrics = {
  insets: { top: 0, right: 0, bottom: 0, left: 0 },
  frame: { x: 0, y: 0, width: 390, height: 844 },
};

describe("Checkout payment details", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockLoadPaymentSettings.mockResolvedValue({
      zelle: "3135550100",
      cashapp: "$savedtag",
    });
  });

  it("displays the loaded Zelle number and Cash App tag after checkout", async () => {
    const { getByText, getByTestId } = render(
      <SafeAreaProvider initialMetrics={safeAreaMetrics}>
        <OrderScreen />
      </SafeAreaProvider>,
    );

    await waitFor(() => {
      expect(mockLoadPaymentSettings).toHaveBeenCalled();
    });

    fireEvent.press(getByText("Pick time"));
    fireEvent.press(getByText("Place Order"));

    await waitFor(() => {
      expect(getByText("Order confirmed!")).toBeTruthy();
    });

    expect(getByTestId("checkout-payment-details")).toHaveTextContent(
      /Zelle: 3135550100/,
    );
    expect(getByTestId("checkout-payment-details")).toHaveTextContent(
      /Cash App: \$savedtag/,
    );
  });
});
