/**
 * TC-3.1.1 — Placing an order: menu → Order (cart) → adjust qty → pickup → place order;
 * success UI with order number, cart cleared, previous orders lists pending.
 *
 * Note: the app shows order confirmation in a modal (“Order received!” + Order #), not Alert.alert.
 */
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import React, { useState } from "react";
import { Pressable, Text, View } from "react-native";
import MenuScreen from "@/src/app/(tabs)/menu/index";
import OrderScreen from "@/src/app/(tabs)/order";
import PreviousOrdersScreen from "@/src/app/(tabs)/previous/index";
import { CartProvider, useCart } from "@/src/context/CartContext";

const mockTestUserId = "test-user-id";

const mockMenuItem = {
  id: 1,
  name: "Chocolate Chip",
  description: "Classic cookie",
  price: 3.5,
  item_image_url: undefined as string | undefined,
  nutrition_label_url: undefined as string | undefined,
  is_active: true,
};

const mockOrdersDB: {
  id: number;
  order_number: number;
  user_id: string;
  status: string;
  created_at: string;
  pickup_at: string;
  notes: string | null;
}[] = [];

const mockOrderItemsDB: {
  order_id: number;
  menu_item_id: number;
  quantity: number;
  unit_price: number;
}[] = [];

let mockNextOrderPk = 7000;

jest.mock("../../src/components/UserPickupScheduler", () => {
  const React = require("react");
  const { Text, View } = require("react-native");
  return function MockPickupScheduler({ onChange, value }: any) {
    React.useEffect(() => {
      if (value != null) return;
      const d = new Date();
      d.setDate(d.getDate() + 1);
      d.setHours(15, 0, 0, 0);
      onChange(d);
    }, [value, onChange]);
    return (
      <View>
        <Text testID="pickup-scheduler-mock">Pickup scheduler (test)</Text>
      </View>
    );
  };
});

jest.mock("../../src/utils/scheduleService", () => {
  const actual = jest.requireActual("../../src/utils/scheduleService");
  return {
    ...actual,
    isPickupTimeAvailable: jest.fn().mockResolvedValue(true),
  };
});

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
    BottomSheetModal: React.forwardRef(
      ({ children }: { children: React.ReactNode }, _ref: unknown) => (
        <View testID="bottom-sheet-mock">{children}</View>
      ),
    ),
    BottomSheetScrollView: ({ children }: { children: React.ReactNode }) => (
      <View>{children}</View>
    ),
    BottomSheetBackdrop: () => null,
  };
});

jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn() },
  useRouter: () => ({ push: jest.fn() }),
  useLocalSearchParams: () => ({}),
}));

jest.mock("@expo/vector-icons", () => ({
  Ionicons: "Ionicons",
}));

jest.mock("react-native-gesture-handler", () => {
  const { View } = require("react-native");
  return {
    Swipeable: ({ children }: { children: React.ReactNode }) => (
      <View>{children}</View>
    ),
  };
});

jest.mock("react-native-safe-area-context", () => ({
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

jest.mock("@/lib/supabase", () => ({
  getSessionSafe: jest.fn().mockResolvedValue({
    data: {
      session: { user: { id: mockTestUserId, email: "shopper@example.com" } },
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
                  Promise.resolve({ data: [mockMenuItem], error: null }),
                ),
              })),
            })),
            in: jest.fn(() =>
              Promise.resolve({
                data: [
                  {
                    id: mockMenuItem.id,
                    name: mockMenuItem.name,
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
      if (table === "orders") {
        return {
          insert: jest.fn((payload: Record<string, unknown>) => ({
            select: jest.fn(() => ({
              single: jest.fn(async () => {
                const row = {
                  id: mockNextOrderPk++,
                  order_number: 2001,
                  user_id: payload.user_id as string,
                  status: (payload.status as string) ?? "pending",
                  created_at: new Date().toISOString(),
                  pickup_at: payload.pickup_at as string,
                  notes: (payload.notes as string | null) ?? null,
                };
                mockOrdersDB.push(row);
                return { data: row, error: null };
              }),
            })),
          })),
          select: jest.fn(() => ({
            eq: jest.fn((_col: string, userId: string) =>
              Promise.resolve({
                data: mockOrdersDB.filter((o) => o.user_id === userId),
                error: null,
              }),
            ),
          })),
        };
      }
      if (table === "order_items") {
        return {
          insert: jest.fn((rows: unknown) => {
            const list = Array.isArray(rows) ? rows : [rows];
            for (const r of list as {
              order_id: number;
              menu_item_id: number;
              quantity: number;
              unit_price: number;
            }[]) {
              mockOrderItemsDB.push({ ...r });
            }
            return Promise.resolve({ error: null });
          }),
          select: jest.fn(() => ({
            in: jest.fn((_col: string, ids: number[]) =>
              Promise.resolve({
                data: mockOrderItemsDB.filter((r) => ids.includes(r.order_id)),
                error: null,
              }),
            ),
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

function CartProbe() {
  const { totalCount } = useCart();
  return (
    <Text testID="cart-total-count-probe">{totalCount}</Text>
  );
}

function PlacingOrderFlowHost() {
  const [tab, setTab] = useState<"menu" | "order" | "previous">("menu");

  return (
    <CartProvider>
      <View style={{ flexDirection: "row", gap: 8, padding: 8 }}>
        <Pressable testID="tab-menu" onPress={() => setTab("menu")}>
          <Text>Menu tab</Text>
        </Pressable>
        <Pressable testID="tab-order" onPress={() => setTab("order")}>
          <Text>Order tab</Text>
        </Pressable>
        <Pressable testID="tab-previous" onPress={() => setTab("previous")}>
          <Text>Previous tab</Text>
        </Pressable>
      </View>
      {tab === "menu" ? <MenuScreen /> : null}
      {tab === "order" ? <OrderScreen /> : null}
      {tab === "previous" ? <PreviousOrdersScreen /> : null}
      <CartProbe />
    </CartProvider>
  );
}

describe("Placing an order — TC-3.1.1", () => {
  jest.setTimeout(25_000);

  beforeEach(() => {
    mockOrdersDB.length = 0;
    mockOrderItemsDB.length = 0;
    mockNextOrderPk = 7000;
    jest.clearAllMocks();
  });

  test("menu → cart → place order shows order #, clears cart, previous orders shows pending", async () => {
    render(<PlacingOrderFlowHost />);

    await waitFor(() => {
      expect(screen.getByText(mockMenuItem.name)).toBeTruthy();
    });

    fireEvent.press(screen.getAllByText("+")[0]!);
    fireEvent.press(screen.getByText("Add to cart"));

    await waitFor(() => {
      expect(screen.getByTestId("cart-total-count-probe")).toHaveTextContent(
        "1",
      );
    });

    fireEvent.press(screen.getByTestId("tab-order"));

    await waitFor(() => {
      expect(screen.getByText("Your Cart")).toBeTruthy();
      expect(screen.getByText(mockMenuItem.name)).toBeTruthy();
    });

    const cartPlusButtons = screen.getAllByText("+");
    fireEvent.press(cartPlusButtons[cartPlusButtons.length - 1]!);

    await waitFor(() => {
      expect(screen.getByTestId("cart-total-count-probe")).toHaveTextContent(
        "2",
      );
    });

    await waitFor(() => {
      expect(screen.getByTestId("pickup-scheduler-mock")).toBeTruthy();
    });

    fireEvent.press(screen.getByText("Place Order"));

    await waitFor(() => {
      expect(screen.getByText("Order received!")).toBeTruthy();
      expect(screen.getByText("2001")).toBeTruthy();
    });

    expect(mockOrdersDB).toHaveLength(1);
    expect(mockOrdersDB[0]!.status).toBe("pending");
    expect(mockOrderItemsDB).toHaveLength(1);
    expect(mockOrderItemsDB[0]!.menu_item_id).toBe(mockMenuItem.id);
    expect(mockOrderItemsDB[0]!.quantity).toBe(2);

    fireEvent.press(screen.getByText("Awesome!"));

    await waitFor(() => {
      expect(
        screen.getByText("Cart is empty. Add cookies from Menu."),
      ).toBeTruthy();
    });

    expect(screen.getByTestId("cart-total-count-probe")).toHaveTextContent("0");

    fireEvent.press(screen.getByTestId("tab-previous"));

    await waitFor(() => {
      expect(screen.getByText(/Order #2001/)).toBeTruthy();
    });

    expect(screen.getByText(/\(pending\)/)).toBeTruthy();
  });
});
