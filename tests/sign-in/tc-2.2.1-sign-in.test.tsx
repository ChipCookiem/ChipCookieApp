/**
 * TC-2.2.1 — User sign in
 * Item: User can sign in with an existing account.
 * Steps: Enter valid email and password; press Sign in.
 * Expected: User is navigated into the app; authenticated successfully; no error alerts.
 */

import React from "react";
import { Alert } from "react-native";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

jest.mock("@/lib/supabase", () => ({
  supabase: {
    auth: {
      signInWithPassword: jest.fn(),
    },
  },
}));

const mockReplace = jest.fn();
const mockPush = jest.fn();

jest.mock("expo-router", () => ({
  router: {
    replace: (...args: unknown[]) => mockReplace(...args),
    push: (...args: unknown[]) => mockPush(...args),
  },
}));

import SignIn from "../../src/app/signin";
import { supabase } from "@/lib/supabase";

const safeAreaMetrics = {
  insets: { top: 0, right: 0, bottom: 0, left: 0 },
  frame: { x: 0, y: 0, width: 390, height: 844 },
};

function renderSignIn() {
  return render(
    <SafeAreaProvider initialMetrics={safeAreaMetrics}>
      <SignIn />
    </SafeAreaProvider>,
  );
}

describe("TC-2.2.1 — User sign in", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(Alert, "alert").mockImplementation(() => {});
    (supabase.auth.signInWithPassword as jest.Mock).mockResolvedValue({
      data: {
        user: { email: "customer@example.com" },
        session: { user: { email: "customer@example.com" } },
      },
      error: null,
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("navigates into the app after valid email, password, and Sign In (no login error alert)", async () => {
    const { getByPlaceholderText, getByText } = renderSignIn();

    fireEvent.changeText(
      getByPlaceholderText("you@example.com"),
      "customer@example.com",
    );
    fireEvent.changeText(getByPlaceholderText("••••••••"), "validPassword1");
    fireEvent.press(getByText("Sign In"));

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith("/(tabs)/menu");
    });

    expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
      email: "customer@example.com",
      password: "validPassword1",
    });

    const loginFailedAlerts = (Alert.alert as jest.Mock).mock.calls.filter(
      (call) => call[0] === "Login failed",
    );
    expect(loginFailedAlerts).toHaveLength(0);
  });
});
