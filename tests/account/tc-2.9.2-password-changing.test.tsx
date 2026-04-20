/**
 * TC-2.9.2 — Password changing (account settings)
 * Steps: Enter current password, new password (meets rules), matching confirm → Update password.
 * Expected: `updateUser({ password })` succeeds; alert title "Password changed!"
 * (Spec also mentions sign-out; the app does not sign out after change today.)
 */

import React from "react";
import { Alert } from "react-native";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const mockUpdateUser = jest.fn().mockResolvedValue({ data: { user: {} }, error: null });

jest.mock("@/lib/supabase", () => ({
  supabase: {
    auth: {
      updateUser: (...args: unknown[]) => mockUpdateUser(...args),
    },
  },
}));

jest.mock("expo-router", () => ({
  router: {
    replace: jest.fn(),
  },
}));

jest.mock("expo-linking", () => ({
  createURL: jest.fn((path: string) => `chipcookie://${path}`),
}));

import AccountSettings from "../../src/app/accountsettings";

const safeAreaMetrics = {
  insets: { top: 0, right: 0, bottom: 0, left: 0 },
  frame: { x: 0, y: 0, width: 390, height: 844 },
};

describe("TC-2.9.2 — Password changing (account settings)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUpdateUser.mockResolvedValue({ data: { user: {} }, error: null });
    jest.spyOn(Alert, "alert").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('calls updateUser with new password and shows "Password changed!" on success', async () => {
    const { getAllByPlaceholderText, getByText } = render(
      <SafeAreaProvider initialMetrics={safeAreaMetrics}>
        <AccountSettings />
      </SafeAreaProvider>,
    );

    const pwdInputs = getAllByPlaceholderText("••••••••");
    expect(pwdInputs.length).toBeGreaterThanOrEqual(3);

    fireEvent.changeText(pwdInputs[0], "Current1!");
    fireEvent.changeText(pwdInputs[1], "Newpass1!");
    fireEvent.changeText(pwdInputs[2], "Newpass1!");

    fireEvent.press(getByText("Update password"));

    await waitFor(() => {
      expect(mockUpdateUser).toHaveBeenCalledWith({
        password: "Newpass1!",
      });
    });

    expect(Alert.alert).toHaveBeenCalledWith("Password changed!");
  });

  it("shows Password not updated when updateUser returns an error", async () => {
    mockUpdateUser.mockResolvedValueOnce({
      data: { user: null },
      error: { message: "Weak password" },
    });

    const { getAllByPlaceholderText, getByText } = render(
      <SafeAreaProvider initialMetrics={safeAreaMetrics}>
        <AccountSettings />
      </SafeAreaProvider>,
    );

    const pwdInputs = getAllByPlaceholderText("••••••••");
    fireEvent.changeText(pwdInputs[0], "Current1!");
    fireEvent.changeText(pwdInputs[1], "Newpass1!");
    fireEvent.changeText(pwdInputs[2], "Newpass1!");

    fireEvent.press(getByText("Update password"));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        "Password not updated",
        "Weak password",
      );
    });
  });
});
