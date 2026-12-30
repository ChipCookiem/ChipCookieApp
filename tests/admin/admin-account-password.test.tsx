/**
 * Admin account tab: show the signed-in email and request a confirmation
 * email before any password change. A failed reset request is not success.
 */

import React from "react";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const mockResetPasswordForEmail = jest.fn();
const mockGetSessionSafe = jest.fn();
const mockOnAuthStateChange = jest.fn(() => ({
  data: { subscription: { unsubscribe: jest.fn() } },
}));

jest.mock("@/lib/supabase", () => ({
  supabase: {
    from: jest.fn(() => ({
      select: () => ({
        eq: () => ({
          maybeSingle: () => Promise.resolve({ data: null, error: null }),
        }),
      }),
    })),
    auth: {
      resetPasswordForEmail: (...args: unknown[]) =>
        mockResetPasswordForEmail(...args),
      signOut: jest.fn(),
      onAuthStateChange: (...args: unknown[]) => mockOnAuthStateChange(...args),
      updateUser: jest.fn(),
    },
  },
  getSessionSafe: (...args: unknown[]) => mockGetSessionSafe(...args),
}));

jest.mock("expo-linking", () => ({
  createURL: jest.fn((path: string) => `chipcookie://${path}`),
}));

jest.mock("expo-router", () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
  }),
}));

import AdminAccount from "../../src/app/admin/tabs/account";

const ADMIN_EMAIL = "chipcookiem@gmail.com";

const safeAreaMetrics = {
  insets: { top: 0, right: 0, bottom: 0, left: 0 },
  frame: { x: 0, y: 0, width: 390, height: 844 },
};

function renderAdminAccount() {
  return render(
    <SafeAreaProvider initialMetrics={safeAreaMetrics}>
      <AdminAccount />
    </SafeAreaProvider>,
  );
}

describe("Admin account tab — email and password reset", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetSessionSafe.mockResolvedValue({
      data: {
        session: {
          user: { email: ADMIN_EMAIL },
        },
      },
    });
    mockResetPasswordForEmail.mockResolvedValue({ data: {}, error: null });
  });

  it("shows the signed-in admin email on the account tab", async () => {
    const { getAllByText, getByLabelText, getByText, getByTestId } =
      renderAdminAccount();

    await waitFor(() => {
      expect(getByTestId("admin-account-email")).toHaveTextContent(ADMIN_EMAIL);
    });

    expect(getByText("Account information")).toBeTruthy();
    expect(getByText("Email")).toBeTruthy();
    expect(getAllByText("Change password").length).toBeGreaterThanOrEqual(1);
    expect(getByLabelText("Change password")).toBeTruthy();
  });

  it("requests a password reset email for the signed-in admin and does not overwrite the password", async () => {
    const { getByLabelText, getByTestId, queryByTestId } = renderAdminAccount();

    await waitFor(() => {
      expect(getByTestId("admin-account-email")).toHaveTextContent(ADMIN_EMAIL);
    });

    fireEvent.press(getByLabelText("Change password"));

    await waitFor(() => {
      expect(mockResetPasswordForEmail).toHaveBeenCalledTimes(1);
    });

    expect(mockResetPasswordForEmail).toHaveBeenCalledWith(
      ADMIN_EMAIL,
      expect.objectContaining({
        redirectTo: expect.any(String),
      }),
    );
    expect(getByTestId("admin-password-reset-success")).toHaveTextContent(
      /Check chipcookiem@gmail.com for a confirmation email/i,
    );
    expect(queryByTestId("admin-password-reset-error")).toBeNull();
  });

  it("does not treat a failed password-reset request as a sent confirmation email", async () => {
    mockResetPasswordForEmail.mockResolvedValueOnce({
      data: {},
      error: { message: "Rate limited" },
    });

    const { getByLabelText, getByText, getByTestId, queryByTestId } =
      renderAdminAccount();

    await waitFor(() => {
      expect(getByTestId("admin-account-email")).toHaveTextContent(ADMIN_EMAIL);
    });

    fireEvent.press(getByLabelText("Change password"));

    await waitFor(() => {
      expect(getByTestId("admin-password-reset-error")).toHaveTextContent(
        "Rate limited",
      );
    });

    expect(queryByTestId("admin-password-reset-success")).toBeNull();
    expect(getByText("Rate limited")).toBeTruthy();
  });
});
