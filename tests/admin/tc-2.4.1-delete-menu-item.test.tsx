/**
 * TC-2.4.1 — Delete menu item
 * Preconditions: Admin is on the menu editor; at least one item exists.
 * Steps: Tap Delete on an item → confirm in the alert.
 * Expected: Item disappears from the list; DB update sets is_deleted to true (soft delete).
 */

import React from "react";
import { Alert, AlertButton } from "react-native";
import { render, fireEvent, waitFor, act } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const mockMenuRangePass = { n: 0 };
let mockPgHandler: ((payload: {
  eventType: string;
  new: Record<string, unknown>;
  old: Record<string, unknown>;
}) => void) | undefined;

const mockServerItem = {
  id: 1,
  name: "Chocolate Chip",
  description: "Classic cookie",
  price: 3.5,
  is_active: true,
  created_at: "2024-01-01T00:00:00Z",
  updated_at: "2024-01-01T00:00:00Z",
  item_image_url: "https://example.com/images/menu_items/1.png",
  nutrition_label_url: null as string | null,
  nutrition_data: null as Record<string, string | number | null> | null,
  is_deleted: false,
};

let mockLastUpdatePatch: Record<string, unknown> | null = null;

function mockMenuItemsTable() {
  return {
    select: () => ({
      eq: () => ({
        range: (_from: number, _to: number) => {
          mockMenuRangePass.n += 1;
          const data =
            mockMenuRangePass.n === 1 ? [{ ...mockServerItem }] : [];
          return Promise.resolve({ data, error: null });
        },
      }),
    }),
    update: (patch: Record<string, unknown> | Record<string, unknown>[]) => {
      const row: Record<string, unknown> = Array.isArray(patch)
        ? { ...patch[0] }
        : { ...patch };
      const oldSnapshot = { ...mockServerItem };
      return {
        eq: (_col: string, _val: unknown) => {
          mockLastUpdatePatch = row;
          Object.assign(mockServerItem, row);
          if (typeof mockServerItem.price === "string") {
            mockServerItem.price = Number(mockServerItem.price);
          }
          Promise.resolve().then(() => {
            mockPgHandler?.({
              eventType: "UPDATE",
              new: { ...mockServerItem },
              old: oldSnapshot,
            });
          });
          return Promise.resolve({ data: null, error: null });
        },
      };
    },
  };
}

const mockChannel = {
  on: jest.fn((_a: string, _b: unknown, cb: (payload: unknown) => void) => {
    mockPgHandler = cb as typeof mockPgHandler;
    return mockChannel;
  }),
  subscribe: jest.fn(),
};

jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn() },
}));

jest.mock("@/lib/supabase", () => ({
  supabase: {
    from: jest.fn((table: string) => {
      if (table === "menu_items") {
        return mockMenuItemsTable();
      }
      return {
        select: () => ({
          eq: () => ({
            range: () => Promise.resolve({ data: [], error: null }),
          }),
        }),
      };
    }),
    channel: jest.fn(() => mockChannel),
    removeChannel: jest.fn(),
    storage: {
      from: () => ({
        remove: () => Promise.resolve({ error: null }),
      }),
    },
  },
}));

import AdminProvider from "../../src/context/adminContext";
import MenuEditor from "../../src/app/admin/tabs/menu-editor/index";

const safeAreaMetrics = {
  insets: { top: 0, right: 0, bottom: 0, left: 0 },
  frame: { x: 0, y: 0, width: 390, height: 844 },
};

describe("TC-2.4.1 — Delete menu item", () => {
  let alertButtons: AlertButton[] | undefined;

  beforeEach(() => {
    mockMenuRangePass.n = 0;
    mockLastUpdatePatch = null;
    mockPgHandler = undefined;
    Object.assign(mockServerItem, {
      id: 1,
      name: "Chocolate Chip",
      description: "Classic cookie",
      price: 3.5,
      is_active: true,
      is_deleted: false,
      item_image_url: "https://example.com/images/menu_items/1.png",
      nutrition_label_url: null,
      nutrition_data: null,
    });

    jest.spyOn(Alert, "alert").mockImplementation((_title, _message, buttons) => {
      alertButtons = buttons;
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("shows confirm alert, soft-deletes in DB, and removes the row from the editor", async () => {
    const { findByText, getByText, queryByText } = render(
      <SafeAreaProvider initialMetrics={safeAreaMetrics}>
        <AdminProvider>
          <MenuEditor />
        </AdminProvider>
      </SafeAreaProvider>,
    );

    await findByText("Chocolate Chip");

    fireEvent.press(getByText("Delete"));

    expect(Alert.alert).toHaveBeenCalledWith(
      "Confirm",
      expect.stringContaining("Chocolate Chip"),
      expect.any(Array),
    );
    expect(alertButtons?.some((b) => b.text === "Delete")).toBe(true);

    const confirmDelete = alertButtons?.find((b) => b.text === "Delete");
    await act(async () => {
      confirmDelete?.onPress?.();
    });

    expect(mockLastUpdatePatch).toEqual({ is_deleted: true });

    await waitFor(() => {
      expect(queryByText("Chocolate Chip")).toBeNull();
    });

    expect(mockServerItem.is_deleted).toBe(true);

    const errorCalls = (Alert.alert as jest.Mock).mock.calls.filter(
      (c) => c[0] === "Error",
    );
    expect(errorCalls).toHaveLength(0);
  });
});
