/**
 * TC-2.2.2 — Admin sign in
 * Item: Admin can sign in with an existing admin account.
 * Steps: Enter valid admin email and password; press Sign in.
 * Expected: Admin is navigated to the admin interface; authenticated successfully; no error alerts.
 *
 * Admin email matches `fallbackAdmins` in lib/admin.ts (chipcookiem@gmail.com).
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
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          maybeSingle: jest.fn().mockResolvedValue({
            data: { user_id: "admin-user-id" },
            error: null,
          }),
        })),
      })),
    })),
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

/** Must be an address `isAdminEmail` treats as admin (see lib/admin.ts). */
const ADMIN_EMAIL = "chipcookiem@gmail.com";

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

describe("TC-2.2.2 — Admin sign in", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(Alert, "alert").mockImplementation(() => {});
    (supabase.auth.signInWithPassword as jest.Mock).mockResolvedValue({
      data: {
        user: { email: ADMIN_EMAIL, id: "admin-user-id" },
        session: { user: { email: ADMIN_EMAIL, id: "admin-user-id" } },
      },
      error: null,
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("navigates to the admin interface after valid admin credentials (no login error alert)", async () => {
    const { getByPlaceholderText, getByText } = renderSignIn();

    fireEvent.changeText(getByPlaceholderText("you@example.com"), ADMIN_EMAIL);
    fireEvent.changeText(getByPlaceholderText("••••••••"), "adminPassword1");
    fireEvent.press(getByText("Sign In"));

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith("/admin/tabs/orders");
    });

    expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
      email: ADMIN_EMAIL,
      password: "adminPassword1",
    });

    const loginFailedAlerts = (Alert.alert as jest.Mock).mock.calls.filter(
      (call) => call[0] === "Login failed",
    );
    expect(loginFailedAlerts).toHaveLength(0);
  });
});
