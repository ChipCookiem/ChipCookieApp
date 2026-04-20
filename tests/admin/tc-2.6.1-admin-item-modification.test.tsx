/**
 * TC-2.6.1 — Admin item modification
 * Preconditions: Admin session; at least one menu item in the database.
 * Steps: Open menu editor → Edit item → toggle Hidden → Submit → confirm upload.
 * Expected: Item shows as "Hidden" in the menu editor list (see MenuItemCard meta).
 */

import React, { useState } from "react";
import { Alert, Switch } from "react-native";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const mockNavRef = {
  setView: (_v: "list" | "edit") => {},
  params: {} as Record<string, string>,
};

jest.mock("expo-router", () => ({
  router: {
    push: jest.fn(
      (opts: { pathname?: string; params?: { id?: number } }) => {
        mockNavRef.params = { id: String(opts?.params?.id ?? "") };
        mockNavRef.setView("edit");
      },
    ),
    back: jest.fn(() => {
      mockNavRef.params = {};
      mockNavRef.setView("list");
    }),
  },
  useLocalSearchParams: () => mockNavRef.params,
}));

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
  /** Menu editor passes this into `MenuItemCard`, which calls `price.toFixed(2)`. */
  price: 3.5,
  is_active: true,
  created_at: "2024-01-01T00:00:00Z",
  updated_at: "2024-01-01T00:00:00Z",
  item_image_url: "https://example.com/images/menu_items/1.png",
  nutrition_label_url: null as string | null,
  nutrition_data: {
    serving_size: "1 cookie",
    servings_per_recipe: "12",
    calories: "200",
    total_fat: "10 g",
    saturated_fat: null,
    trans_fat: null,
    cholesterol: null,
    sodium: null,
    total_carbohydrates: null,
    dietary_fiber: null,
    total_sugars: null,
    added_sugars: null,
  },
  is_deleted: false,
};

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
    update: (rows: Record<string, unknown>[]) => ({
      eq: (_col: string, _val: unknown) => {
        Object.assign(mockServerItem, rows[0]);
        const p = mockServerItem.price;
        mockServerItem.price =
          typeof p === "string" ? Number(p) : typeof p === "number" ? p : 0;
        Promise.resolve().then(() => {
          mockPgHandler?.({
            eventType: "UPDATE",
            new: { ...mockServerItem },
            old: { ...mockServerItem },
          });
        });
        return Promise.resolve({ data: null, error: null });
      },
    }),
  };
}

const mockChannel = {
    on: jest.fn((_a: string, _b: unknown, cb: (payload: unknown) => void) => {
      mockPgHandler = cb as typeof mockPgHandler;
      return mockChannel;
    }),
  subscribe: jest.fn(),
};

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

jest.mock("@/lib/image-upload", () => ({
  pickImage: jest.fn(),
  uploadImage: jest.fn(),
  getPublicURL: jest.fn(() => "https://example.com/new.png"),
}));

import AdminProvider from "../../src/context/adminContext";
import MenuEditor from "../../src/app/admin/tabs/menu-editor/index";
import CreateItem from "../../src/app/admin/tabs/menu-editor/create-item";

const safeAreaMetrics = {
  insets: { top: 0, right: 0, bottom: 0, left: 0 },
  frame: { x: 0, y: 0, width: 390, height: 844 },
};

function AdminEditFlowHost() {
  const [view, setView] = useState<"list" | "edit">("list");
  mockNavRef.setView = setView;

  return (
    <SafeAreaProvider initialMetrics={safeAreaMetrics}>
      <AdminProvider>
        {view === "list" ? <MenuEditor /> : <CreateItem />}
      </AdminProvider>
    </SafeAreaProvider>
  );
}

describe("TC-2.6.1 — Admin item modification", () => {
  beforeEach(() => {
    mockMenuRangePass.n = 0;
    mockNavRef.params = {};
    Object.assign(mockServerItem, {
      id: 1,
      name: "Chocolate Chip",
      description: "Classic cookie",
      price: 3.5,
      is_active: true,
      item_image_url: "https://example.com/images/menu_items/1.png",
      nutrition_data: {
        serving_size: "1 cookie",
        servings_per_recipe: "12",
        calories: "200",
        total_fat: "10 g",
        saturated_fat: null,
        trans_fat: null,
        cholesterol: null,
        sodium: null,
        total_carbohydrates: null,
        dietary_fiber: null,
        total_sugars: null,
        added_sugars: null,
      },
      is_deleted: false,
    });
    jest.spyOn(Alert, "alert").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("after hide + submit + confirm, menu editor shows Hidden for that item", async () => {
    const { findByText, getByText, getAllByText, UNSAFE_getByType } = render(
      <AdminEditFlowHost />,
    );

    await findByText("Chocolate Chip");
    await findByText("Active");

    fireEvent.press(getByText("Edit"));

    await findByText("Edit Item");

    const hiddenSwitch = UNSAFE_getByType(Switch);
    fireEvent(hiddenSwitch, "onValueChange", true);

    fireEvent.press(getByText("Submit Item"));
    fireEvent.press(getByText("Upload Item"));

    await findByText("Upload success!");
    fireEvent.press(getByText("Dismiss"));

    await waitFor(() => {
      expect(getAllByText("Hidden").length).toBeGreaterThanOrEqual(1);
    });

    expect(
      (Alert.alert as jest.Mock).mock.calls.some(
        (c) => c[0] === "Could not update item",
      ),
    ).toBe(false);
  });
});
