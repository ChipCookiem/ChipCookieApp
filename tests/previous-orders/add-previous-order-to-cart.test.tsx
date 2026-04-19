/**
 * TC-2.12.1 — Previous orders: list loads, detail sheet, add to cart + success alert.
 *
 * Matches copy in src/app/(tabs)/previous/index.tsx ("Add Previous Order to Cart", "Added to cart").
 */
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import React from "react";
import { Alert, Text, View } from "react-native";
import PreviousOrdersScreen from "@/src/app/(tabs)/previous/index";
import { CartProvider, useCart } from "@/src/context/CartContext";

jest.mock("@react-navigation/native", () => ({
  useFocusEffect: (cb: () => void | (() => void)) => {
    const React = require("react");
    React.useEffect(() => {
      const cleanup = cb();
      return typeof cleanup === "function" ? cleanup : undefined;
    }, []);
  },
}));

jest.mock("@gorhom/bottom-sheet", () => {
  const React = require("react");
  const { View } = require("react-native");
  return {
    BottomSheetModal: React.forwardRef(({ children }: { children: React.ReactNode }, ref: unknown) => {
      React.useImperativeHandle(ref, () => ({
        present: jest.fn(),
        dismiss: jest.fn(),
      }));
      return <View testID="bottom-sheet-mock">{children}</View>;
    }),
    BottomSheetScrollView: ({ children }: { children: React.ReactNode }) => (
      <View>{children}</View>
    ),
    BottomSheetBackdrop: () => null,
  };
});

jest.mock("expo-router", () => ({
  useRouter: () => ({ push: jest.fn() }),
  useLocalSearchParams: () => ({}),
}));

jest.mock("@expo/vector-icons", () => ({
  Ionicons: "Ionicons",
}));

jest.mock("react-native-safe-area-context", () => ({
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

const mockPreviousOrdersRows = [
  {
    id: 501,
    order_number: 100,
    user_id: "test-user",
    created_at: "2024-06-01T12:00:00.000Z",
    status: "completed",
  },
];

jest.mock("@/lib/supabase", () => ({
  getSessionSafe: jest.fn().mockResolvedValue({
    data: { session: { user: { id: "test-user" } } },
  }),
  supabase: {
    auth: {
      onAuthStateChange: jest.fn(() => ({
        data: { subscription: { unsubscribe: jest.fn() } },
      })),
    },
    from: jest.fn((table: string) => {
      if (table === "orders") {
        return {
          select: jest.fn(() => ({
            eq: jest.fn(() =>
              Promise.resolve({ data: mockPreviousOrdersRows, error: null }),
            ),
          })),
        };
      }
      if (table === "order_items") {
        return {
          select: jest.fn(() => ({
            in: jest.fn(() =>
              Promise.resolve({
                data: [
                  {
                    order_id: 501,
                    menu_item_id: 7,
                    quantity: 2,
                    unit_price: 3.5,
                  },
                ],
                error: null,
              }),
            ),
          })),
        };
      }
      if (table === "menu_items") {
        return {
          select: jest.fn(() => ({
            in: jest.fn(() =>
              Promise.resolve({
                data: [
                  {
                    id: 7,
                    name: "Chocolate Chip",
                    item_image_url: null,
                    is_active: true,
                    is_deleted: false,
                  },
                ],
                error: null,
              }),
            ),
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
    channel: jest.fn(() => ({
      on: jest.fn().mockReturnThis(),
      subscribe: jest.fn(),
    })),
  },
}));

function CartTotalProbe() {
  const { totalCount } = useCart();
  return (
    <View>
      <Text testID="cart-total">{totalCount}</Text>
    </View>
  );
}

describe("Previous orders — TC-2.12.1", () => {
  test("shows order, opens details, add to cart shows alert and updates cart", async () => {
    const alertSpy = jest.spyOn(Alert, "alert").mockImplementation(() => {});

    const { getByText, getByTestId } = render(
      <CartProvider>
        <PreviousOrdersScreen />
        <CartTotalProbe />
      </CartProvider>,
    );

    await waitFor(() => {
      expect(getByText(/Order #100/)).toBeTruthy();
    });

    expect(getByText(/2x Chocolate Chip/)).toBeTruthy();

    fireEvent.press(getByText(/Order #100/));

    await waitFor(() => {
      expect(getByText("Add Previous Order to Cart")).toBeTruthy();
    });

    fireEvent.press(getByText("Add Previous Order to Cart"));

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith(
        "Added to cart",
        "This previous order was added to your cart.",
      );
    });

    await waitFor(() => {
      expect(getByTestId("cart-total")).toHaveTextContent("2");
    });

    alertSpy.mockRestore();
  });
});
