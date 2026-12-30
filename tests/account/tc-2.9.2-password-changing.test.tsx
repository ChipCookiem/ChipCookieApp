/**
 * TC-2.9.2 — Password changing (account settings)
 * The customer re-enters the new password, then the app sends a confirmation
 * email with resetPasswordForEmail. The password is not overwritten silently.
 */

import React from "react";
import { Alert } from "react-native";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const mockUpdateUser = jest.fn().mockResolvedValue({ data: { user: {} }, error: null });
const mockResetPasswordForEmail = jest.fn();
const mockGetSessionSafe = jest.fn();

jest.mock("@/lib/supabase", () => ({
  getSessionSafe: (...args: unknown[]) => mockGetSessionSafe(...args),
  supabase: {
    auth: {
      updateUser: (...args: unknown[]) => mockUpdateUser(...args),
      resetPasswordForEmail: (...args: unknown[]) =>
        mockResetPasswordForEmail(...args),
    },
  },
}));

jest.mock("expo-router", () => ({
  router: {
    replace: jest.fn(),
    back: jest.fn(),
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
    mockResetPasswordForEmail.mockResolvedValue({ data: {}, error: null });
    mockGetSessionSafe.mockResolvedValue({
      data: {
        session: {
          user: {
            email: "sam@example.com",
            user_metadata: { first_name: "Sam", last_name: "Baker" },
          },
        },
      },
    });
    jest.spyOn(Alert, "alert").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("sends a password confirmation email and does not call updateUser with the new password", async () => {
    const { getAllByPlaceholderText, getByText, findByTestId } = render(
      <SafeAreaProvider initialMetrics={safeAreaMetrics}>
        <AccountSettings />
      </SafeAreaProvider>,
    );

    await findByTestId("settings-current-email");
    const pwdInputs = getAllByPlaceholderText("••••••••");
    expect(pwdInputs.length).toBeGreaterThanOrEqual(2);

    fireEvent.changeText(pwdInputs[0], "Newpass1!");
    fireEvent.changeText(pwdInputs[1], "Newpass1!");

    fireEvent.press(getByText("Update password"));

    await waitFor(() => {
      expect(mockResetPasswordForEmail).toHaveBeenCalledWith(
        "sam@example.com",
        expect.objectContaining({
          redirectTo: expect.any(String),
        }),
      );
    });

    expect(mockUpdateUser).not.toHaveBeenCalledWith(
      expect.objectContaining({ password: expect.any(String) }),
    );
    expect(Alert.alert).toHaveBeenCalledWith(
      "Confirm the password change",
      expect.stringContaining("sam@example.com"),
    );
    expect(Alert.alert).not.toHaveBeenCalledWith("Password changed!");
  });

  it("shows Password not updated when the confirmation email request fails", async () => {
    mockResetPasswordForEmail.mockResolvedValueOnce({
      data: {},
      error: { message: "Rate limited" },
    });

    const { getAllByPlaceholderText, getByText, findByTestId } = render(
      <SafeAreaProvider initialMetrics={safeAreaMetrics}>
        <AccountSettings />
      </SafeAreaProvider>,
    );

    await findByTestId("settings-current-email");
    const pwdInputs = getAllByPlaceholderText("••••••••");
    fireEvent.changeText(pwdInputs[0], "Newpass1!");
    fireEvent.changeText(pwdInputs[1], "Newpass1!");

    fireEvent.press(getByText("Update password"));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        "Password not updated",
        "Rate limited",
      );
    });
    expect(Alert.alert).not.toHaveBeenCalledWith(
      "Confirm the password change",
      expect.anything(),
    );
  });
});
