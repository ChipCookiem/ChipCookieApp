/**
 * TC-2.4.1 — Delete menu item: confirm alert + soft delete (is_deleted: true).
 *
 * Note: The menu editor list usually drops the row after a realtime UPDATE; this test
 * asserts the delete action and DB update from the card + adminContext flow.
 */
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { Alert } from "react-native";
import MenuItemCard from "@/src/components/menu-item-card";

const mockEq = jest.fn().mockResolvedValue({ error: null });
const mockUpdate = jest.fn(() => ({ eq: mockEq }));

jest.mock("@/lib/supabase", () => ({
  supabase: {
    from: jest.fn(() => ({
      update: mockUpdate,
    })),
  },
}));

jest.mock("expo-router", () => ({
  router: { push: jest.fn(), back: jest.fn(), replace: jest.fn() },
}));

describe("Delete menu item — TC-2.4.1", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockEq.mockResolvedValue({ error: null });
  });

  test("shows confirm alert, then soft-deletes via Supabase when Delete is confirmed", async () => {
    const alertSpy = jest
      .spyOn(Alert, "alert")
      .mockImplementation((title, message, buttons) => {
        const confirmDelete = (
          buttons as { text?: string; onPress?: () => void }[] | undefined
        )?.find((b) => b.text === "Delete");
        confirmDelete?.onPress?.();
      });

    const { getByText } = render(
      <MenuItemCard
        id={42}
        name="Sugar Cookie"
        src="https://cdn.example/menu/sugar.png"
        nutritionLabel={null}
        price={2.5}
        isActive={true}
      />,
    );

    fireEvent.press(getByText("Delete"));

    expect(alertSpy).toHaveBeenCalledWith(
      "Confirm",
      "Are you sure you'd like to delete Sugar Cookie?",
      expect.any(Array),
    );

    await waitFor(() => {
      expect(mockUpdate).toHaveBeenCalledWith({ is_deleted: true });
    });
    expect(mockEq).toHaveBeenCalledWith("id", 42);

    alertSpy.mockRestore();
  });

  test("does not call Supabase when user cancels the confirm alert", () => {
    const alertSpy = jest
      .spyOn(Alert, "alert")
      .mockImplementation((_title, _message, buttons) => {
        const cancel = (
          buttons as { text?: string; onPress?: () => void }[] | undefined
        )?.find((b) => b.text === "Cancel");
        cancel?.onPress?.();
      });

    const { getByText } = render(
      <MenuItemCard
        id={99}
        name="Oatmeal"
        src="https://cdn.example/menu/oat.png"
        nutritionLabel={null}
        price={3}
        isActive={true}
      />,
    );

    fireEvent.press(getByText("Delete"));

    expect(mockUpdate).not.toHaveBeenCalled();

    alertSpy.mockRestore();
  });
});
