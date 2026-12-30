/**
 * Sign-in forgot-password stays on the Supabase recovery-email flow.
 */

import React from "react";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const mockResetPasswordForEmail = jest.fn();

jest.mock("@/lib/supabase", () => ({
  supabase: {
    auth: {
      signInWithPassword: jest.fn(),
      resetPasswordForEmail: (...args: unknown[]) =>
        mockResetPasswordForEmail(...args),
    },
  },
}));

jest.mock("expo-linking", () => ({
  createURL: jest.fn((path: string) => `chipcookie://${path}`),
}));

jest.mock("expo-router", () => ({
  router: {
    replace: jest.fn(),
    push: jest.fn(),
  },
}));

import SignIn from "../../src/app/signin";

const safeAreaMetrics = {
  insets: { top: 0, right: 0, bottom: 0, left: 0 },
  frame: { x: 0, y: 0, width: 390, height: 844 },
};

describe("Sign-in forgot password", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockResetPasswordForEmail.mockResolvedValue({ data: {}, error: null });
  });

  it("sends a reset email for the typed address and shows check-your-email", async () => {
    const { getByPlaceholderText, getByText } = render(
      <SafeAreaProvider initialMetrics={safeAreaMetrics}>
        <SignIn />
      </SafeAreaProvider>,
    );

    fireEvent.changeText(
      getByPlaceholderText("you@example.com"),
      "chipcookiem@gmail.com",
    );
    fireEvent.press(getByText("Forgot password?"));

    await waitFor(() => {
      expect(mockResetPasswordForEmail).toHaveBeenCalledWith(
        "chipcookiem@gmail.com",
        expect.objectContaining({ redirectTo: expect.any(String) }),
      );
    });

    expect(getByText("Check your email")).toBeTruthy();
  });

  it("does not claim a reset email was sent when Supabase returns an error", async () => {
    mockResetPasswordForEmail.mockResolvedValueOnce({
      data: {},
      error: { message: "Email rate limit exceeded" },
    });

    const { getByPlaceholderText, getByText, queryByText } = render(
      <SafeAreaProvider initialMetrics={safeAreaMetrics}>
        <SignIn />
      </SafeAreaProvider>,
    );

    fireEvent.changeText(
      getByPlaceholderText("you@example.com"),
      "chipcookiem@gmail.com",
    );
    fireEvent.press(getByText("Forgot password?"));

    await waitFor(() => {
      expect(getByText("Could not send reset link")).toBeTruthy();
    });

    expect(getByText("Email rate limit exceeded")).toBeTruthy();
    expect(queryByText("Check your email")).toBeNull();
  });
});
