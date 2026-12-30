import React from "react";
import { Alert } from "react-native";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const mockUpdateUser = jest.fn();
const mockGetSessionSafe = jest.fn();

jest.mock("@/lib/supabase", () => ({
  getSessionSafe: (...args: unknown[]) => mockGetSessionSafe(...args),
  supabase: {
    auth: {
      updateUser: (...args: unknown[]) => mockUpdateUser(...args),
      signOut: jest.fn(),
      onAuthStateChange: jest.fn(() => ({
        data: { subscription: { unsubscribe: jest.fn() } },
      })),
    },
  },
}));

jest.mock("expo-router", () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
  }),
  router: {
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
  },
}));

jest.mock("../../src/app/welcome", () => {
  const React = require("react");
  const { Text } = require("react-native");
  return function WelcomeMock() {
    return <Text>Welcome</Text>;
  };
});

import Account from "../../src/app/(tabs)/account";

const safeAreaMetrics = {
  insets: { top: 0, right: 0, bottom: 0, left: 0 },
  frame: { x: 0, y: 0, width: 390, height: 844 },
};

describe("Customer account tab name and email", () => {
  beforeEach(() => {
    jest.clearAllMocks();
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
    mockUpdateUser.mockResolvedValue({ data: { user: {} }, error: null });
    jest.spyOn(Alert, "alert").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("shows the account email and lets the customer save a name", async () => {
    const { findByTestId, getByText } = render(
      <SafeAreaProvider initialMetrics={safeAreaMetrics}>
        <Account />
      </SafeAreaProvider>,
    );

    expect(await findByTestId("account-email")).toHaveTextContent(
      "sam@example.com",
    );
    expect(await findByTestId("account-name-input")).toHaveDisplayValue(
      "Sam Baker",
    );

    fireEvent.changeText(await findByTestId("account-name-input"), "Jamie Cookie");
    fireEvent.press(getByText("Save name"));

    await waitFor(() => {
      expect(mockUpdateUser).toHaveBeenCalledWith({
        data: {
          name: "Jamie Cookie",
          full_name: "Jamie Cookie",
          first_name: "Jamie",
          last_name: "Cookie",
        },
      });
    });
    expect(getByText("Name saved. It will appear on orders you place.")).toBeTruthy();
  });

  it("does not show a saved name when Supabase rejects the update", async () => {
    mockUpdateUser.mockResolvedValueOnce({
      data: { user: null },
      error: { message: "Network down" },
    });

    const { findByTestId, getByText, queryByText } = render(
      <SafeAreaProvider initialMetrics={safeAreaMetrics}>
        <Account />
      </SafeAreaProvider>,
    );

    fireEvent.changeText(await findByTestId("account-name-input"), "Jamie Cookie");
    fireEvent.press(getByText("Save name"));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith("Name not saved", "Network down");
    });
    expect(queryByText("Name saved. It will appear on orders you place.")).toBeNull();
  });
});
