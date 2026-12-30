/**
 * TC-2.9.1 — Change email from account settings
 * The customer re-enters the new email, then Supabase sends a confirmation.
 * The account email is not treated as changed until that confirmation succeeds.
 */

import React from "react";
import { Alert } from "react-native";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const mockUpdateUser = jest.fn().mockResolvedValue({ data: { user: {} }, error: null });
const mockGetSessionSafe = jest.fn();

jest.mock("@/lib/supabase", () => ({
  getSessionSafe: (...args: unknown[]) => mockGetSessionSafe(...args),
  supabase: {
    auth: {
      updateUser: (...args: unknown[]) => mockUpdateUser(...args),
      resetPasswordForEmail: jest.fn(),
    },
  },
}));

const mockReplace = jest.fn();

jest.mock("expo-router", () => ({
  router: {
    replace: (...args: unknown[]) => mockReplace(...args),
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

describe("TC-2.9.1 — Email changing (account settings)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUpdateUser.mockResolvedValue({ data: { user: {} }, error: null });
    mockGetSessionSafe.mockResolvedValue({
      data: {
        session: {
          user: {
            email: "old@example.com",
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

  it("requests email confirmation for the new email and does not treat it as changed yet", async () => {
    const { getByPlaceholderText, getByText, getByTestId, findByTestId } = render(
      <SafeAreaProvider initialMetrics={safeAreaMetrics}>
        <AccountSettings />
      </SafeAreaProvider>,
    );

    await findByTestId("settings-current-email");
    fireEvent.changeText(getByPlaceholderText("new@example.com"), "new@example.com");
    fireEvent.changeText(getByPlaceholderText("Confirm new email"), "new@example.com");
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

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        "Confirm your new email",
        expect.stringContaining("new@example.com"),
      );
    });

    expect(getByTestId("settings-current-email").props.children).toBe(
      "old@example.com",
    );
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it("does not send the email change when the confirmation email does not match", async () => {
    const { getByPlaceholderText, getByText, findByTestId } = render(
      <SafeAreaProvider initialMetrics={safeAreaMetrics}>
        <AccountSettings />
      </SafeAreaProvider>,
    );

    await findByTestId("settings-current-email");
    fireEvent.changeText(getByPlaceholderText("new@example.com"), "new@example.com");
    fireEvent.changeText(getByPlaceholderText("Confirm new email"), "other@example.com");
    fireEvent.press(getByText("Update email"));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        "Emails don't match",
        "New email and confirm email must match.",
      );
    });
    expect(mockUpdateUser).not.toHaveBeenCalled();
  });

  it("shows an error alert when updateUser returns an error", async () => {
    mockUpdateUser.mockResolvedValueOnce({
      data: { user: null },
      error: { message: "Rate limited" },
    });

    const { getByPlaceholderText, getByText, findByTestId } = render(
      <SafeAreaProvider initialMetrics={safeAreaMetrics}>
        <AccountSettings />
      </SafeAreaProvider>,
    );

    await findByTestId("settings-current-email");
    fireEvent.changeText(getByPlaceholderText("new@example.com"), "new@example.com");
    fireEvent.changeText(getByPlaceholderText("Confirm new email"), "new@example.com");
    fireEvent.press(getByText("Update email"));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalled();
    });

    expect(Alert.alert).toHaveBeenCalledWith(
      "Your email was not updated. Please try again later.",
      "Rate limited",
    );
    expect(Alert.alert).not.toHaveBeenCalledWith(
      "Confirm your new email",
      expect.anything(),
    );
    expect(mockReplace).not.toHaveBeenCalled();
  });
});
