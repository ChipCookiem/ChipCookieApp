/**
 * Admin Account tab payment editors: show saved Cash App / Zelle values,
 * send edits to the backend, and do not treat a failed save as success.
 */

import React from "react";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const ADMIN_EMAIL = "chipcookiem@gmail.com";
const ADMIN_ID = "admin-user-id";

const mockGetSessionSafe = jest.fn();
const mockOnAuthStateChange = jest.fn(() => ({
  data: { subscription: { unsubscribe: jest.fn() } },
}));
const mockFrom = jest.fn();
const mockUpsert = jest.fn();

jest.mock("@/lib/supabase", () => ({
  supabase: {
    from: (...args: unknown[]) => mockFrom(...args),
    auth: {
      resetPasswordForEmail: jest.fn(),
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

function paymentSelectQuery(row: { zelle: string; cashapp: string } | null) {
  return {
    select: () => ({
      eq: () => ({
        maybeSingle: () => Promise.resolve({ data: row, error: null }),
      }),
    }),
    upsert: (payload: unknown, options: unknown) => {
      mockUpsert(payload, options);
      return {
        select: () => ({
          maybeSingle: () =>
            Promise.resolve({
              data: {
                zelle: (payload as { zelle: string }).zelle,
                cashapp: (payload as { cashapp: string }).cashapp,
              },
              error: null,
            }),
        }),
      };
    },
  };
}

describe("Admin account tab — payment details", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetSessionSafe.mockResolvedValue({
      data: {
        session: {
          user: { id: ADMIN_ID, email: ADMIN_EMAIL },
        },
      },
    });
    mockFrom.mockImplementation((table: string) => {
      if (table === "admins") {
        return {
          select: () => ({
            eq: () => ({
              maybeSingle: () =>
                Promise.resolve({
                  data: { user_id: ADMIN_ID },
                  error: null,
                }),
            }),
          }),
        };
      }
      return paymentSelectQuery({
        zelle: "3135550100",
        cashapp: "$savedtag",
      });
    });
  });

  it("shows the current Cash App tag and Zelle number", async () => {
    const { getByTestId, getByText, getByLabelText } = renderAdminAccount();

    await waitFor(() => {
      expect(getByTestId("admin-payment-cashapp").props.value).toBe("$savedtag");
    });
    expect(getByTestId("admin-payment-zelle").props.value).toBe("3135550100");
    expect(getByText("Payment details")).toBeTruthy();
    expect(getByText("Account information")).toBeTruthy();
    expect(getByLabelText("Change password")).toBeTruthy();
    expect(getByText("Feedback")).toBeTruthy();
    expect(getByText("Reviews")).toBeTruthy();
    expect(getByText("Log out")).toBeTruthy();
  });

  it("saving calls the backend with the edited values", async () => {
    const { getByLabelText, getByTestId } = renderAdminAccount();

    await waitFor(() => {
      expect(getByTestId("admin-payment-cashapp").props.value).toBe("$savedtag");
    });

    fireEvent.changeText(getByTestId("admin-payment-cashapp"), "$newchip");
    fireEvent.changeText(getByTestId("admin-payment-zelle"), "3135550199");
    fireEvent.press(getByLabelText("Save payment details"));

    await waitFor(() => {
      expect(mockUpsert).toHaveBeenCalledTimes(1);
    });

    expect(mockUpsert).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 1,
        zelle: "3135550199",
        cashapp: "$newchip",
      }),
      { onConflict: "id" },
    );
    expect(getByTestId("admin-payment-success")).toHaveTextContent(
      /Payment details saved/i,
    );
  });

  it("does not show a failed save as success", async () => {
    mockFrom.mockImplementation((table: string) => {
      if (table === "admins") {
        return {
          select: () => ({
            eq: () => ({
              maybeSingle: () =>
                Promise.resolve({
                  data: { user_id: ADMIN_ID },
                  error: null,
                }),
            }),
          }),
        };
      }
      return {
        select: () => ({
          eq: () => ({
            maybeSingle: () =>
              Promise.resolve({
                data: { zelle: "3135550100", cashapp: "$savedtag" },
                error: null,
              }),
          }),
        }),
        upsert: (payload: unknown, options: unknown) => {
          mockUpsert(payload, options);
          return {
            select: () => ({
              maybeSingle: () =>
                Promise.resolve({
                  data: null,
                  error: { message: "permission denied for table payment_settings" },
                }),
            }),
          };
        },
      };
    });

    const { getByLabelText, getByTestId, queryByTestId } = renderAdminAccount();

    await waitFor(() => {
      expect(getByTestId("admin-payment-cashapp").props.value).toBe("$savedtag");
    });

    fireEvent.changeText(getByTestId("admin-payment-cashapp"), "$newchip");
    fireEvent.press(getByLabelText("Save payment details"));

    await waitFor(() => {
      expect(getByTestId("admin-payment-error")).toHaveTextContent(
        "permission denied for table payment_settings",
      );
    });
    expect(queryByTestId("admin-payment-success")).toBeNull();
  });
});
