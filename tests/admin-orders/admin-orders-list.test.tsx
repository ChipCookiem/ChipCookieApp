/**
 * T-2.13.1 — Admin orders tab: customer orders load with order #, email, items, created/pickup times.
 */
import React from "react";
import { render, waitFor } from "@testing-library/react-native";
import OrdersScreen from "@/src/app/admin/tabs/orders";

const mockAdminOrderRow = {
  id: 42,
  user_id: "cust-uuid",
  status: "pending",
  notes: null,
  created_at: "2024-06-15T14:30:00.000Z",
  pickup_at: "2024-06-16T10:00:00.000Z",
  users_view: { email: "customer@example.com" },
  order_items: [
    {
      quantity: 2,
      unit_price: 3.5,
      menu_items: [{ name: "Chocolate Chip" }],
    },
  ],
};

jest.mock("@/lib/supabase", () => ({
  supabase: {
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        order: jest.fn(() =>
          Promise.resolve({ data: [mockAdminOrderRow], error: null }),
        ),
      })),
    })),
  },
}));

jest.mock("@/lib/notifications", () => ({
  sendOrderStatusNotification: jest
    .fn()
    .mockResolvedValue({ sent: 0, attempted: 0 }),
}));

jest.mock("expo-router", () => ({
  Stack: {
    Screen: () => null,
  },
}));

jest.mock("react-native-dropdown-select-list", () => ({
  SelectList: () => null,
}));

jest.mock("@expo/vector-icons", () => ({
  MaterialCommunityIcons: "MaterialCommunityIcons",
}));

jest.mock("react-native-safe-area-context", () => ({
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
}));

describe("Admin orders — T-2.13.1", () => {
  test("displays loaded order with id, customer email, line items, and schedule copy", async () => {
    const { getByText, queryByText } = render(<OrdersScreen />);

    await waitFor(() => {
      expect(queryByText("Loading orders...")).toBeNull();
    });

    expect(getByText("Order #42")).toBeTruthy();
    expect(getByText("Email: customer@example.com")).toBeTruthy();
    expect(getByText(/Created on:/)).toBeTruthy();
    expect(getByText(/Pickup on:/)).toBeTruthy();
    expect(getByText(/2 items/)).toBeTruthy();
    expect(getByText(/\$7\.00/)).toBeTruthy();
    expect(getByText("Chocolate Chip")).toBeTruthy();
    expect(getByText("x2")).toBeTruthy();
    expect(queryByText("Unable to load orders.")).toBeNull();
  });
});
