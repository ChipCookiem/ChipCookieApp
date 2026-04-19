/**
 * TC-2.6.2 — Menu editor reflects menu_items updates (realtime subscription in AdminProvider).
 */
import React from "react";
import { act, render, waitFor } from "@testing-library/react-native";
import { Text, View } from "react-native";
import AdminProvider, {
  type MenuItem,
  useAdminContext,
} from "@/src/context/adminContext";

const mockAdminMenuSeedRows: MenuItem[] = [
  {
    id: 1,
    name: "Old Name",
    description: "Desc",
    price: "3",
    is_active: true,
    created_at: "2024-01-01",
    updated_at: "2024-01-01",
    item_image_url: "https://cdn.example/a.png",
    nutrition_label_url: null,
    nutrition_data: null,
    is_deleted: false,
  },
];

let mockRangeCallCount = 0;
const mockRealtimeHandlers: ((payload: unknown) => void)[] = [];

const mockChannel = {
  on: jest.fn(
    (_event: string, _filter: unknown, cb: (payload: unknown) => void) => {
      mockRealtimeHandlers.push(cb);
      return mockChannel;
    },
  ),
  subscribe: jest.fn(),
};

jest.mock("@/lib/supabase", () => ({
  supabase: {
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          range: jest.fn(() => {
            mockRangeCallCount++;
            if (mockRangeCallCount === 1) {
              return Promise.resolve({
                data: mockAdminMenuSeedRows,
                error: null,
              });
            }
            return Promise.resolve({ data: [], error: null });
          }),
        })),
      })),
    })),
    channel: jest.fn(() => mockChannel),
    removeChannel: jest.fn(),
  },
}));

function ItemNamesProbe() {
  const ctx = useAdminContext();
  const items = ctx?.items;
  if (!items?.length) {
    return <Text testID="names">loading</Text>;
  }
  return (
    <View>
      {items.map((it: MenuItem) => (
        <Text key={it.id}>{it.name}</Text>
      ))}
    </View>
  );
}

describe("Menu item modification — TC-2.6.2 (realtime subscription)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockRangeCallCount = 0;
    mockRealtimeHandlers.length = 0;
  });

  test("subscribes to menu_items and applies UPDATE payload to context items", async () => {
    const { getByText, queryByText } = render(
      <AdminProvider>
        <ItemNamesProbe />
      </AdminProvider>,
    );

    await waitFor(() => {
      expect(getByText("Old Name")).toBeTruthy();
    });

    expect(mockChannel.on).toHaveBeenCalled();
    expect(mockChannel.subscribe).toHaveBeenCalled();
    expect(mockRealtimeHandlers.length).toBeGreaterThan(0);

    const updated: MenuItem = {
      ...mockAdminMenuSeedRows[0]!,
      name: "Changed Name",
    };

    await act(async () => {
      mockRealtimeHandlers[0]!({
        eventType: "UPDATE",
        new: updated,
        old: mockAdminMenuSeedRows[0],
      });
    });

    expect(getByText("Changed Name")).toBeTruthy();
    expect(queryByText("Old Name")).toBeNull();
  });
});
