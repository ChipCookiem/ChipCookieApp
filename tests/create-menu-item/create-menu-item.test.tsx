/**
 * TC-2.3.1 — Create menu item: upload item information.
 *
 * Matches create flow in src/app/admin/tabs/menu-editor/create-item.tsx (confirm modal
 * + success modal). Nutrition label is captured as nutrition_data fields; the screen
 * has a single "Choose Item Image" control (no separate nutrition label image).
 */
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { Alert } from "react-native";
import CreateItem from "@/src/app/admin/tabs/menu-editor/create-item";
import * as ImageUpload from "@/lib/image-upload";

const mockMenuItemsInsert = jest.fn().mockResolvedValue({ data: [], error: null });

jest.mock("@/lib/supabase", () => ({
  supabase: {
    from: jest.fn(() => ({
      insert: (...args: unknown[]) => mockMenuItemsInsert(...args),
    })),
  },
}));

jest.mock("@/src/context/adminContext", () => ({
  useAdminContext: jest.fn(() => ({ items: [], setItems: jest.fn() })),
}));

const mockRouterBack = jest.fn();

jest.mock("expo-router", () => ({
  router: { back: mockRouterBack },
  useLocalSearchParams: jest.fn(() => ({})),
}));

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

jest.mock("@expo/vector-icons", () => ({
  Ionicons: "Ionicons",
}));

const fakePickedAsset = {
  uri: "file:///fake-item.png",
  base64: "ZmFrZQ==",
  width: 100,
  height: 100,
};

jest.mock("@/lib/image-upload", () => ({
  pickImage: jest.fn().mockResolvedValue(fakePickedAsset),
  uploadImage: jest.fn().mockResolvedValue(undefined),
  getPublicURL: jest.fn(() => "https://cdn.example.test/menu_items/123.png"),
}));

describe("Create menu item — TC-2.3.1", () => {
  jest.setTimeout(20_000);

  beforeEach(() => {
    jest.clearAllMocks();
    mockMenuItemsInsert.mockResolvedValue({ data: [], error: null });
  });

  test("submits form after confirm, inserts menu row, clears fields on success dismiss", async () => {
    const alertSpy = jest.spyOn(Alert, "alert").mockImplementation(() => {});

    const { getByPlaceholderText, getByText, findByText } = render(<CreateItem />);

    fireEvent.changeText(
      getByPlaceholderText("Chocolate Chip Cookies"),
      "Cookie",
    );
    fireEvent.changeText(
      getByPlaceholderText("A warm cookie with melted chocolate chips."),
      "A warm cookie",
    );
    fireEvent.changeText(getByPlaceholderText("0.00"), "1.00");

    fireEvent.changeText(getByPlaceholderText("1 cookie (100 g)"), "1 cookie");
    fireEvent.changeText(getByPlaceholderText("578"), "100");

    fireEvent.press(getByText("Choose Item Image"));

    await waitFor(() => {
      expect(ImageUpload.pickImage).toHaveBeenCalled();
    });

    fireEvent.press(getByText("Submit Item"));

    expect(await findByText("Are you sure you want to upload this item?")).toBeTruthy();

    fireEvent.press(getByText("Upload Item"));

    await waitFor(() => {
      expect(ImageUpload.uploadImage).toHaveBeenCalled();
    });

    await waitFor(() => {
      expect(mockMenuItemsInsert).toHaveBeenCalled();
    });

    expect(mockMenuItemsInsert).toHaveBeenCalledWith([
      expect.objectContaining({
        name: "Cookie",
        description: "A warm cookie",
        price: "1.00",
        item_image_url: "https://cdn.example.test/menu_items/123.png",
        is_active: true,
        nutrition_data: expect.objectContaining({
          serving_size: "1 cookie",
          calories: 100,
        }),
      }),
    ]);

    expect(alertSpy).not.toHaveBeenCalled();

    expect(await findByText("Cookie has been successfully created.")).toBeTruthy();

    fireEvent.press(getByText("Dismiss"));

    await waitFor(() => {
      expect(getByPlaceholderText("Chocolate Chip Cookies").props.value).toBe("");
      expect(
        getByPlaceholderText("A warm cookie with melted chocolate chips.").props.value,
      ).toBe("");
      expect(getByPlaceholderText("0.00").props.value).toBe("");
    });

    alertSpy.mockRestore();
  });
});
