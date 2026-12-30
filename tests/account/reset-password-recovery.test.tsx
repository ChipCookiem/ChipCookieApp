/**
 * Completing a password reset requires a recovery session from the email link.
 */

import React from "react";
import { Alert } from "react-native";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const mockUpdateUser = jest.fn();
const mockGetSession = jest.fn();
const mockSetSession = jest.fn();
const mockExchangeCodeForSession = jest.fn();
const mockGetInitialURL = jest.fn();

jest.mock("@/lib/supabase", () => ({
  supabase: {
    auth: {
      updateUser: (...args: unknown[]) => mockUpdateUser(...args),
      getSession: (...args: unknown[]) => mockGetSession(...args),
      setSession: (...args: unknown[]) => mockSetSession(...args),
      exchangeCodeForSession: (...args: unknown[]) =>
        mockExchangeCodeForSession(...args),
      onAuthStateChange: jest.fn(() => ({
        data: { subscription: { unsubscribe: jest.fn() } },
      })),
    },
  },
}));

jest.mock("expo-linking", () => ({
  getInitialURL: (...args: unknown[]) => mockGetInitialURL(...args),
  addEventListener: jest.fn(() => ({ remove: jest.fn() })),
}));

jest.mock("expo-router", () => ({
  router: {
    replace: jest.fn(),
  },
  useLocalSearchParams: jest.fn(() => ({})),
}));

import ResetPassword from "../../src/app/reset-password";

const safeAreaMetrics = {
  insets: { top: 0, right: 0, bottom: 0, left: 0 },
  frame: { x: 0, y: 0, width: 390, height: 844 },
};

describe("Reset password recovery session", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(Alert, "alert").mockImplementation(() => {});
    mockGetInitialURL.mockResolvedValue(null);
    mockGetSession.mockResolvedValue({ data: { session: { user: {} } } });
    mockUpdateUser.mockResolvedValue({ data: { user: {} }, error: null });
    mockSetSession.mockResolvedValue({ data: { session: {} }, error: null });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("does not update the password when the email recovery session was not established", async () => {
    const { getAllByPlaceholderText, getByText } = render(
      <SafeAreaProvider initialMetrics={safeAreaMetrics}>
        <ResetPassword />
      </SafeAreaProvider>,
    );

    await waitFor(() => {
      expect(getByText("Update password")).toBeTruthy();
    });

    const pwdInputs = getAllByPlaceholderText("••••••••");
    fireEvent.changeText(pwdInputs[0], "Newpass1!");
    fireEvent.changeText(pwdInputs[1], "Newpass1!");
    fireEvent.press(getByText("Update password"));

    await waitFor(() => {
      expect(
        getByText(
          "Open the confirmation link from your email first. After that link opens this screen, enter a new password and confirm it.",
        ),
      ).toBeTruthy();
    });

    expect(mockUpdateUser).not.toHaveBeenCalled();
  });

  it("updates the password only after the email link establishes a recovery session", async () => {
    mockGetInitialURL.mockResolvedValue(
      "chipcookie://reset-password#access_token=token&refresh_token=refresh&type=recovery",
    );

    const { getAllByPlaceholderText, getByText } = render(
      <SafeAreaProvider initialMetrics={safeAreaMetrics}>
        <ResetPassword />
      </SafeAreaProvider>,
    );

    await waitFor(() => {
      expect(mockSetSession).toHaveBeenCalledWith({
        access_token: "token",
        refresh_token: "refresh",
      });
    });

    const pwdInputs = getAllByPlaceholderText("••••••••");
    fireEvent.changeText(pwdInputs[0], "Newpass1!");
    fireEvent.changeText(pwdInputs[1], "Newpass1!");
    fireEvent.press(getByText("Update password"));

    await waitFor(() => {
      expect(mockUpdateUser).toHaveBeenCalledWith({ password: "Newpass1!" });
    });
  });
});
