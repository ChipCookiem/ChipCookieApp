/**
 * TC-2.12.1 — Previous orders: view order and add to cart
 * Preconditions: Customer logged in; at least one prior order exists.
 * Steps: Open Previous → open latest order → Add Previous Order to Cart.
 * Expected: Order listed with details; sheet shows line items; cart receives items; success alert.
 */

import React from "react";
import { Alert, Text } from "react-native";
import { render, fireEvent, waitFor, act } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const TEST_USER_ID = "test-user-id";
const MOCK_ORDER_DB_ID = "ord-db-abc";

const mockMenuList = [
  {
    id: 1,
    name: "Chocolate Chip",
    description: "Classic",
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
      (r) =>
        r.user_id === p.user_id && r.menu_item_id === p.menu_item_id,
    );
    const row: CartRow = { ...p, menu_items };
    if (idx >= 0) {
      mockCartRows[idx] = row;
    } else {
      mockCartRows.push(row);
    }
  }
}

jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn() },
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
  useLocalSearchParams: () => ({}),
}));

jest.mock("@react-navigation/native", () => {
  const React = require("react");
  return {
    useFocusEffect: (cb: () => void | (() => void)) => {
      React.useEffect(() => {
        const out = cb();
        return typeof out === "function" ? out : undefined;
      }, []);
    },
  };
});

jest.mock("@gorhom/bottom-sheet", () => {
  const React = require("react");
  const { View, ScrollView } = require("react-native");
  const BottomSheetModal = React.forwardRef(
    (props: { children?: React.ReactNode; onDismiss?: () => void }, ref: React.Ref<{ present: () => void; dismiss: () => void }>) => {
      const [open, setOpen] = React.useState(false);
      React.useImperativeHandle(ref, () => ({
        present: () => setOpen(true),
        dismiss: () => {
          setOpen(false);
          props.onDismiss?.();
        },
      }));
      if (!open) {
        return null;
      }
      return <View testID="bottom-sheet-mock">{props.children}</View>;
    },
  );
  return {
    BottomSheetModal,
    BottomSheetBackdrop: () => null,
    BottomSheetScrollView: ScrollView,
  };
});

const mockOrderRows: Record<string, unknown>[] = [
  {
    id: MOCK_ORDER_DB_ID,
    order_number: 55,
    user_id: TEST_USER_ID,
    status: "completed",
    created_at: "2026-04-20T15:00:00.000Z",
  },
];

const mockOrderItemRows: {
  order_id: string;
  menu_item_id: number;
  quantity: number;
  unit_price: number;
}[] = [
  {
    order_id: MOCK_ORDER_DB_ID,
    menu_item_id: 1,
    quantity: 2,
    unit_price: 3.5,
  },
];

jest.mock("@/lib/supabase", () => ({
  getSessionSafe: jest.fn().mockResolvedValue({
    data: { session: { user: { id: TEST_USER_ID } } },
  }),
  supabase: {
    from: jest.fn((table: string) => {
      if (table === "orders") {
        return {
          select: () => ({
            eq: (_c: string, _uid: string) =>
              Promise.resolve({
                data: mockOrderRows.filter((r) => r.user_id === _uid),
                error: null,
              }),
          }),
          update: () => ({
            eq: () => Promise.resolve({ error: null }),
          }),
        };
      }
      if (table === "order_items") {
        return {
          select: () => ({
            in: (_col: string, ids: string[]) =>
              Promise.resolve({
                data: mockOrderItemRows.filter((r) =>
                  ids.includes(r.order_id),
                ),
                error: null,
              }),
          }),
        };
      }
      if (table === "menu_items") {
        return {
          select: () => ({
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
            _opts?: unknown,
          ) => {
            mockUpsertCart(payload);
            return Promise.resolve({ error: null });
          },
          delete: () => ({
            eq: () => Promise.resolve({ error: null }),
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

import PreviousOrdersScreen from "../../src/app/(tabs)/previous/index";
import { CartProvider, useCart } from "../../src/context/CartContext";

const safeAreaMetrics = {
  insets: { top: 0, right: 0, bottom: 0, left: 0 },
  frame: { x: 0, y: 0, width: 390, height: 844 },
};

function CartTotalsProbe() {
  const { totalCount } = useCart();
  return <Text testID="cart-total-count">{totalCount}</Text>;
}

describe("TC-2.12.1 — Previous orders (view + add to cart)", () => {
  beforeEach(() => {
    mockCartRows.length = 0;
    jest.spyOn(Alert, "alert").mockImplementation(() => {});
    globalThis.requestAnimationFrame = ((cb: (n: number) => void) => {
      cb(0);
      return 0;
    }) as typeof requestAnimationFrame;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("lists the order, opens details, adds lines to cart, and shows Added to cart", async () => {
    const { findByText, getByText, getByTestId } = render(
      <SafeAreaProvider initialMetrics={safeAreaMetrics}>
        <CartProvider>
          <PreviousOrdersScreen />
          <CartTotalsProbe />
        </CartProvider>
      </SafeAreaProvider>,
    );

    await findByText("Previous Orders");
    await findByText(/Order #55/);
    await findByText(/2x Chocolate Chip/);

    await act(async () => {
      fireEvent.press(getByText(/Order #55/));
    });

    await findByText("Add Previous Order to Cart");
    expect(getByText("Chocolate Chip")).toBeTruthy();

    fireEvent.press(getByText("Add Previous Order to Cart"));

    await waitFor(() => {
      expect(getByTestId("cart-total-count").props.children).toBe(2);
    });

    expect(
      (Alert.alert as jest.Mock).mock.calls.some(
        (c) => c[0] === "Added to cart",
      ),
    ).toBe(true);

    expect(mockCartRows.some((r) => r.menu_item_id === 1 && r.quantity === 2)).toBe(
      true,
    );
  });
});
