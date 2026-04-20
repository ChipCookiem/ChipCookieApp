/**
 * TC-2.9.1 — Change email from account settings
 * Preconditions: User on account settings (change-email section).
 * Steps: Enter current email, new email, submit (Update email).
 * Expected (app behavior): Supabase email update succeeds with redirect URL;
 * app navigates to verify-email flow for confirmation — not an inline "Email Changed!" alert.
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

const mockReplace = jest.fn();

jest.mock("expo-router", () => ({
  router: {
    replace: (...args: unknown[]) => mockReplace(...args),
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

describe("TC-2.9.1 — Email changing (account settings)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUpdateUser.mockResolvedValue({ data: { user: {} }, error: null });
    jest.spyOn(Alert, "alert").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("submits new email via updateUser and navigates to verifyEmail on success", async () => {
    const { getByPlaceholderText, getByText } = render(
      <SafeAreaProvider initialMetrics={safeAreaMetrics}>
        <AccountSettings />
      </SafeAreaProvider>,
    );

    fireEvent.changeText(getByPlaceholderText("you@example.com"), "old@example.com");
    fireEvent.changeText(getByPlaceholderText("new@example.com"), "new@example.com");
    fireEvent.press(getByText("Update email"));

    await waitFor(() => {
      expect(mockUpdateUser).toHaveBeenCalled();
    });

    expect(mockUpdateUser).toHaveBeenCalledWith(
      { email: "new@example.com" },
      expect.objectContaining({
        emailRedirectTo: expect.any(String),
      }),
    );

    expect(mockReplace).toHaveBeenCalledWith({
      pathname: "/verifyEmail",
      params: { email: "new@example.com" },
    });

    const errorAlerts = (Alert.alert as jest.Mock).mock.calls.filter(
      (c) =>
        typeof c[0] === "string" &&
        c[0].includes("email was not updated"),
    );
    expect(errorAlerts).toHaveLength(0);
  });

  it('shows an error alert when updateUser returns an error', async () => {
    mockUpdateUser.mockResolvedValueOnce({
      data: { user: null },
      error: { message: "Rate limited" },
    });

    const { getByPlaceholderText, getByText } = render(
      <SafeAreaProvider initialMetrics={safeAreaMetrics}>
        <AccountSettings />
      </SafeAreaProvider>,
    );

    fireEvent.changeText(getByPlaceholderText("you@example.com"), "old@example.com");
    fireEvent.changeText(getByPlaceholderText("new@example.com"), "new@example.com");
    fireEvent.press(getByText("Update email"));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalled();
    });

    expect(Alert.alert).toHaveBeenCalledWith(
      "Your email was not updated. Please try again later.",
      "Rate limited",
    );
    expect(mockReplace).not.toHaveBeenCalled();
  });
});
