/**
 * A saved customer name is written onto a placed order and shown on the
 * confirmation, previous orders, and admin orders screens.
 */

import React, { useState } from "react";
import { fireEvent, render, waitFor, act } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const TEST_USER_ID = "test-user-id";
const SAVED_NAME = "Jamie Cookie";

const mockMenuList = [
  {
    id: 1,
    name: "Chocolate Chip",
    description: "Classic cookie",
    price: 3.5,
    item_image_url: null as string | null,
    nutrition_label_url: undefined as string | undefined,
    is_active: true,
    is_deleted: false,
  },
];

type CartRow = {
  user_id: string;
  menu_item_id: number;
  quantity: number;
  menu_items: {
    id: number;
    name: string;
    price: number;
    item_image_url: string | null;
  };
};

const mockCartRows: CartRow[] = [];
const mockOrderRows: Record<string, unknown>[] = [];
const mockOrderItemRows: {
  order_id: string;
  menu_item_id: number;
  quantity: number;
  unit_price: number;
}[] = [];

let mockLastOrdersInsert: Record<string, unknown> | null = null;

function mockUpsertCart(
  payload:
    | { user_id: string; menu_item_id: number; quantity: number }
    | { user_id: string; menu_item_id: number; quantity: number }[],
) {
  const rows = Array.isArray(payload) ? payload : [payload];
  for (const p of rows) {
    const menu = mockMenuList.find((m) => m.id === p.menu_item_id);
    const menu_items = {
      id: menu?.id ?? p.menu_item_id,
      name: menu?.name ?? "Item",
      price: menu?.price ?? 0,
      item_image_url: menu?.item_image_url ?? null,
    };
    const idx = mockCartRows.findIndex(
      (r) => r.user_id === p.user_id && r.menu_item_id === p.menu_item_id,
    );
    const row: CartRow = { ...p, menu_items };
    if (idx >= 0) mockCartRows[idx] = row;
    else mockCartRows.push(row);
  }
}

const mockNavRef = {
  setTab: (_t: "menu" | "order" | "previous") => {},
};

jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn() },
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
  useLocalSearchParams: () => ({}),
  Stack: { Screen: () => null },
}));

jest.mock("../../src/utils/scheduleService", () => ({
  fetchClosedRulesForDate: jest.fn().mockResolvedValue([]),
  fetchOrderCountsForDay: jest.fn().mockResolvedValue({}),
  isPickupTimeAvailable: jest.fn().mockResolvedValue(true),
}));

jest.mock("../../src/utils/schedule", () => {
  const actual = jest.requireActual("../../src/utils/schedule");
  return {
    ...actual,
    generateAvailableSlots: () => ["14:00"],
  };
});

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

jest.mock("@gorhom/bottom-sheet", () => {
  const React = require("react");
  const { ScrollView } = require("react-native");
  return {
    BottomSheetModal: React.forwardRef(() => null),
    BottomSheetBackdrop: () => null,
    BottomSheetScrollView: ScrollView,
  };
});

jest.mock("@react-navigation/native", () => {
  const React = require("react");
  return {
    NavigationContext: React.createContext(null),
    useFocusEffect: (cb: () => void | (() => void)) => {
      React.useEffect(() => {
        const out = cb();
        return typeof out === "function" ? out : undefined;
      }, []);
    },
  };
});

jest.mock("@/lib/notifications", () => ({
  notifyAdminsOfNewOrder: jest.fn().mockResolvedValue(undefined),
  sendOrderStatusNotification: jest.fn().mockResolvedValue({ attempted: 0, sent: 0 }),
}));

jest.mock("@/lib/supabase", () => ({
  getSessionSafe: jest.fn().mockResolvedValue({
    data: {
      session: {
        user: {
          id: TEST_USER_ID,
          email: "jamie@example.com",
          user_metadata: { name: SAVED_NAME, first_name: "Jamie", last_name: "Cookie" },
        },
      },
    },
  }),
  supabase: {
    from: jest.fn((table: string) => {
      if (table === "menu_items") {
        return {
          select: () => ({
            eq: () => ({
              eq: () => ({
                order: () =>
                  Promise.resolve({ data: mockMenuList, error: null }),
              }),
            }),
            in: (_col: string, ids: number[]) =>
              Promise.resolve({
                data: mockMenuList.filter((m) => ids.includes(m.id)),
                error: null,
              }),
          }),
        };
      }
      if (table === "cart_items") {
        return {
          select: () => ({
            eq: () => ({
              order: () =>
                Promise.resolve({
                  data: mockCartRows.filter((r) => r.user_id === TEST_USER_ID),
                  error: null,
                }),
            }),
          }),
          upsert: (
            payload:
              | { user_id: string; menu_item_id: number; quantity: number }
              | { user_id: string; menu_item_id: number; quantity: number }[],
          ) => {
            mockUpsertCart(payload);
            return Promise.resolve({ error: null });
          },
          delete: () => ({
            eq: (_c: string, _v: string) => {
              for (let i = mockCartRows.length - 1; i >= 0; i--) {
                if (mockCartRows[i].user_id === _v) mockCartRows.splice(i, 1);
              }
              return Promise.resolve({ error: null });
            },
          }),
        };
      }
      if (table === "orders") {
        return {
          insert: (row: Record<string, unknown>) => ({
            select: () => ({
              single: () => {
                mockLastOrdersInsert = row;
                const inserted = {
                  id: "ord-db-1",
                  order_number: "CC-NAME",
                  ...row,
                  created_at: new Date().toISOString(),
                };
                mockOrderRows.push(inserted);
                return Promise.resolve({ data: inserted, error: null });
              },
            }),
          }),
          select: () => ({
            eq: (_c: string, _userId: string) =>
              Promise.resolve({
                data: mockOrderRows.filter((r) => r.user_id === _userId),
                error: null,
              }),
            order: () =>
              Promise.resolve({
                data: [
                  {
                    id: 1,
                    user_id: TEST_USER_ID,
                    status: "pending",
                    created_at: "2026-04-20T15:00:00.000Z",
                    pickup_at: "2026-04-20T16:00:00.000Z",
                    order_number: "CC-NAME",
                    customer_name: SAVED_NAME,
                    users_view: { email: "jamie@example.com" },
                    order_items: [
                      { quantity: 2, unit_price: 3.5, menu_items: { name: "Chocolate Chip" } },
                    ],
                  },
                ],
                error: null,
              }),
          }),
          update: () => ({
            eq: () => Promise.resolve({ data: null, error: null }),
          }),
        };
      }
      if (table === "order_items") {
        return {
          insert: (rows: unknown[]) => {
            for (const r of rows as {
              order_id: string;
              menu_item_id: number;
              quantity: number;
              unit_price: number;
            }[]) {
              mockOrderItemRows.push({ ...r });
            }
            return Promise.resolve({ error: null });
          },
          select: () => ({
            in: (_col: string, ids: string[]) =>
              Promise.resolve({
                data: mockOrderItemRows.filter((r) => ids.includes(r.order_id)),
                error: null,
              }),
          }),
        };
      }
      return {
        select: () => ({
          eq: () => Promise.resolve({ data: [], error: null }),
        }),
      };
    }),
    auth: {
      onAuthStateChange: jest.fn(() => ({
        data: { subscription: { unsubscribe: jest.fn() } },
      })),
    },
    channel: jest.fn(() => ({
      on: jest.fn(function chain() {
        return this;
      }),
      subscribe: jest.fn(),
    })),
    removeChannel: jest.fn(),
  },
}));

import MenuScreen from "../../src/app/(tabs)/menu/index";
import OrderScreen from "../../src/app/(tabs)/order";
import PreviousOrdersScreen from "../../src/app/(tabs)/previous/index";
import { CartProvider } from "../../src/context/CartContext";
import { orderCustomerName } from "../../lib/customerProfile";

const safeAreaMetrics = {
  insets: { top: 0, right: 0, bottom: 0, left: 0 },
  frame: { x: 0, y: 0, width: 390, height: 844 },
};

function OrderFlowHost() {
  const [tab, setTab] = useState<"menu" | "order" | "previous">("menu");
  mockNavRef.setTab = setTab;

  return (
    <SafeAreaProvider initialMetrics={safeAreaMetrics}>
      <CartProvider>
        {tab === "menu" ? <MenuScreen /> : null}
        {tab === "order" ? <OrderScreen /> : null}
        {tab === "previous" ? <PreviousOrdersScreen /> : null}
      </CartProvider>
    </SafeAreaProvider>
  );
}

describe("Saved customer name on placed orders", () => {
  beforeEach(() => {
    mockCartRows.length = 0;
    mockOrderRows.length = 0;
    mockOrderItemRows.length = 0;
    mockLastOrdersInsert = null;
  });

  it("includes the saved name on the order insert and confirmation", async () => {
    const { findByText, getByText, getAllByText } = render(<OrderFlowHost />);

    await findByText("Chocolate Chip");
    fireEvent.press(getAllByText("+")[0]);
    fireEvent.press(getAllByText("+")[0]);
    fireEvent.press(getAllByText("+")[0]);
    fireEvent.press(getByText("Add to cart"));

    await waitFor(() => {
      expect(mockCartRows.length).toBeGreaterThanOrEqual(1);
    });

    await act(async () => {
      mockNavRef.setTab("order");
    });

    await findByText("Your Cart");
    await findByText("14:00");
    fireEvent.press(getByText("14:00"));
    fireEvent.press(getAllByText("+")[0]);
    fireEvent.press(getByText("Place Order"));

    await findByText("Order confirmed!");
    expect(mockLastOrdersInsert?.customer_name).toBe(SAVED_NAME);
    expect(await findByText(`Name: ${SAVED_NAME}`)).toBeTruthy();
  });

  it("shows the saved name on previous orders", async () => {
    mockOrderRows.push({
      id: "ord-db-1",
      order_number: "CC-NAME",
      user_id: TEST_USER_ID,
      status: "pending",
      created_at: new Date().toISOString(),
      customer_name: SAVED_NAME,
    });
    mockOrderItemRows.push({
      order_id: "ord-db-1",
      menu_item_id: 1,
      quantity: 2,
      unit_price: 3.5,
    });

    const { findByText } = render(
      <SafeAreaProvider initialMetrics={safeAreaMetrics}>
        <CartProvider>
          <PreviousOrdersScreen />
        </CartProvider>
      </SafeAreaProvider>,
    );

    expect(await findByText(`Name: ${SAVED_NAME}`)).toBeTruthy();
  });

  it("includes the saved name on the admin order display path", () => {
    expect(
      orderCustomerName({
        customer_name: SAVED_NAME,
        users_view: { email: "jamie@example.com" },
      }),
    ).toBe(SAVED_NAME);
  });
});
