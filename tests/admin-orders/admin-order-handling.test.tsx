/**
 * T-2.14.1 — Admin order handling: approve / reject updates DB and notifies customer.
 */
import React from "react";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { Alert } from "react-native";
import OrdersScreen from "@/src/app/admin/tabs/orders";
import { sendOrderStatusNotification } from "@/lib/notifications";
import { supabase } from "@/lib/supabase";

const mockAdminOrdersTwo = [
  {
    id: 101,
    user_id: "user-101",
    status: "pending",
    notes: null,
    created_at: "2024-06-15T14:30:00.000Z",
    pickup_at: "2024-06-16T10:00:00.000Z",
    users_view: { email: "buyer101@example.com" },
    order_items: [
      {
        quantity: 1,
        unit_price: 4,
        menu_items: [{ name: "Oatmeal" }],
      },
    ],
  },
  {
    id: 102,
    user_id: "user-102",
    status: "pending",
    notes: null,
    created_at: "2024-06-14T12:00:00.000Z",
    pickup_at: "2024-06-17T15:00:00.000Z",
    users_view: { email: "buyer102@example.com" },
    order_items: [
      {
        quantity: 3,
        unit_price: 2,
        menu_items: [{ name: "Sugar" }],
      },
    ],
  },
];

jest.mock("@/lib/supabase", () => ({
  supabase: {
    from: jest.fn(),
  },
}));

jest.mock("@/lib/notifications", () => ({
  sendOrderStatusNotification: jest
    .fn()
    .mockResolvedValue({ sent: 1, attempted: 1 }),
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

const fromMock = supabase.from as jest.Mock;
const notifyMock = sendOrderStatusNotification as jest.Mock;

function setupFromMock() {
  const mockOrdersUpdate = jest.fn();
  const mockOrdersEq = jest.fn((col: string, id: number) => ({
    select: jest.fn(() => {
      const patch = mockOrdersUpdate.mock.calls[mockOrdersUpdate.mock.calls.length - 1]?.[0] as
        | { status: string }
        | undefined;
      const base = mockAdminOrdersTwo.find((o) => o.id === id)!;
      return Promise.resolve({
        data: [{ ...base, status: patch?.status ?? base.status }],
        error: null,
      });
    }),
  }));
  mockOrdersUpdate.mockImplementation(() => ({ eq: mockOrdersEq }));

  fromMock.mockImplementation(() => ({
    select: jest.fn(() => ({
      order: jest.fn(() =>
        Promise.resolve({ data: mockAdminOrdersTwo, error: null }),
      ),
    })),
    update: mockOrdersUpdate,
  }));

  return { mockOrdersUpdate, mockOrdersEq };
}

describe("Admin order handling — T-2.14.1", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    notifyMock.mockResolvedValue({ sent: 1, attempted: 1 });
  });

  test("Approve Order persists approved status and sends notification", async () => {
    const { mockOrdersUpdate, mockOrdersEq } = setupFromMock();

    const alertSpy = jest
      .spyOn(Alert, "alert")
      .mockImplementation((_title, _message, buttons) => {
        const approve = (
          buttons as { text?: string; onPress?: () => void }[] | undefined
        )?.find((b) => b.text === "Approve Order");
        void approve?.onPress?.();
      });

    const { getByText } = render(<OrdersScreen />);

    await waitFor(() => {
      expect(getByText("Order #101")).toBeTruthy();
    });

    fireEvent.press(getByText("Order #101"));

    await waitFor(() => {
      expect(mockOrdersUpdate).toHaveBeenCalledWith({ status: "approved" });
    });
    expect(mockOrdersEq).toHaveBeenCalledWith("id", 101);

    await waitFor(() => {
      expect(notifyMock).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: "user-101",
          email: "buyer101@example.com",
          orderId: 101,
          newStatus: "approved",
        }),
      );
    });

    alertSpy.mockRestore();
  });

  test("Reject Order persists rejected status and sends notification", async () => {
    const { mockOrdersUpdate, mockOrdersEq } = setupFromMock();

    const alertSpy = jest
      .spyOn(Alert, "alert")
      .mockImplementation((_title, _message, buttons) => {
        const rejectBtn = (
          buttons as { text?: string; onPress?: () => void }[] | undefined
        )?.find((b) => b.text === "Reject Order");
        void rejectBtn?.onPress?.();
      });

    const { getByText } = render(<OrdersScreen />);

    await waitFor(() => {
      expect(getByText("Order #102")).toBeTruthy();
    });

    fireEvent.press(getByText("Order #102"));

    await waitFor(() => {
      expect(mockOrdersUpdate).toHaveBeenCalledWith({ status: "rejected" });
    });
    expect(mockOrdersEq).toHaveBeenCalledWith("id", 102);

    await waitFor(() => {
      expect(notifyMock).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: "user-102",
          email: "buyer102@example.com",
          orderId: 102,
          newStatus: "rejected",
        }),
      );
    });

    alertSpy.mockRestore();
  });
});
