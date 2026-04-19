/**
 * TC-2.6.1 — Admin item modification: toggle Hidden, confirm upload, persist is_active.
 * Menu editor shows "Hidden" when is_active is false (see MenuItemCard).
 */
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { Alert } from "react-native";
import CreateItem from "@/src/app/admin/tabs/menu-editor/create-item";
import type { MenuItem } from "@/src/context/adminContext";

const mockEq = jest.fn().mockResolvedValue({ error: null });
const mockUpdate = jest.fn(() => ({ eq: mockEq }));

jest.mock("@/lib/supabase", () => ({
  supabase: {
    from: jest.fn(() => ({
      update: mockUpdate,
    })),
  },
}));

const mockEditSeedItem: MenuItem = {
  id: 1,
  name: "Vanilla Bean",
  description: "Classic vanilla",
  price: "2.5",
  is_active: true,
  created_at: "2024-01-01",
  updated_at: "2024-01-01",
  item_image_url: "https://cdn.example/menu/vanilla.png",
  nutrition_label_url: null,
  nutrition_data: {
    serving_size: "1 cookie",
    servings_per_recipe: 12,
    calories: 200,
    total_fat: null,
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

/** Stable array reference so CreateItem's useEffect([id, items]) does not loop. */
const mockAdminCtxItems: MenuItem[] = [mockEditSeedItem];

jest.mock("@/src/context/adminContext", () => ({
  useAdminContext: jest.fn(() => ({
    items: mockAdminCtxItems,
    setItems: jest.fn(),
  })),
}));

jest.mock("expo-router", () => ({
  router: { back: jest.fn(), push: jest.fn(), replace: jest.fn() },
  useLocalSearchParams: jest.fn(() => ({ id: "1" })),
}));

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

jest.mock("@expo/vector-icons", () => ({
  Ionicons: "Ionicons",
}));

jest.mock("@/lib/image-upload", () => ({
  pickImage: jest.fn().mockResolvedValue(undefined),
  uploadImage: jest.fn().mockResolvedValue(undefined),
  getPublicURL: jest.fn(() => "https://cdn.example/x.png"),
}));

describe("Menu item modification — TC-2.6.1 (hidden toggle)", () => {
  jest.setTimeout(20_000);

  beforeEach(() => {
    jest.clearAllMocks();
    mockEq.mockResolvedValue({ error: null });
  });

  test("update sends is_active false when Hidden is enabled and upload is confirmed", async () => {
    const alertSpy = jest.spyOn(Alert, "alert").mockImplementation(() => {});

    const { getByText, findByText, getByRole } = render(<CreateItem />);

    await waitFor(() => {
      expect(getByText("Edit Item")).toBeTruthy();
    });

    const hiddenSwitch = getByRole("switch");
    fireEvent(hiddenSwitch, "onValueChange", true);

    fireEvent.press(getByText("Submit Item"));
    expect(await findByText("Are you sure you want to upload this item?")).toBeTruthy();
    fireEvent.press(getByText("Upload Item"));

    await waitFor(() => {
      expect(mockUpdate).toHaveBeenCalled();
    });

    const updateArg = mockUpdate.mock.calls[0]?.[0];
    expect(updateArg?.[0]).toEqual(
      expect.objectContaining({
        is_active: false,
        name: "Vanilla Bean",
      }),
    );
    expect(mockEq).toHaveBeenCalledWith("id", "1");

    expect(alertSpy).not.toHaveBeenCalled();
    alertSpy.mockRestore();
  });
});
