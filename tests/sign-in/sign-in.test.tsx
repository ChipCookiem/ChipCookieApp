/**
 * TC-2.2.1 — User sign in: valid credentials navigate into the app (menu).
 * TC-2.2.2 — Admin sign in: valid admin credentials navigate to the admin interface.
 *
 * DB / real auth is mocked; confirming sessions end-to-end is manual or E2E.
 */
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { Alert } from "react-native";
import SignIn from "@/src/app/signin";
import { supabase } from "@/lib/supabase";

jest.mock("@/lib/admin", () => ({
  isAdminEmail: (email?: string | null) =>
    String(email ?? "").toLowerCase() === "admin@example.com",
}));

jest.mock("@/lib/supabase", () => ({
  supabase: {
    auth: {
      signInWithPassword: jest.fn(),
    },
  },
}));

const mockRouterReplace = jest.fn();

jest.mock("expo-router", () => ({
  router: {
    replace: (...args: unknown[]) => mockRouterReplace(...args),
    push: jest.fn(),
    back: jest.fn(),
  },
}));

const signInWithPassword = supabase.auth.signInWithPassword as jest.Mock;

function mockSuccessfulSession(email: string) {
  signInWithPassword.mockResolvedValue({
    data: {
      user: { email },
      session: { user: { email } },
    },
    error: null,
  });
}

describe("Sign in", () => {
  jest.setTimeout(20_000);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("TC-2.2.1: user signs in and is routed to the main app", async () => {
    const alertSpy = jest.spyOn(Alert, "alert").mockImplementation(() => {});
    mockSuccessfulSession("customer@example.com");

    const { getByPlaceholderText, getByText } = render(<SignIn />);

    fireEvent.changeText(getByPlaceholderText("you@example.com"), "customer@example.com");
    fireEvent.changeText(getByPlaceholderText("••••••••"), "secretPass1!");
    fireEvent.press(getByText("Sign In"));

    await waitFor(() => {
      expect(signInWithPassword).toHaveBeenCalledWith({
        email: "customer@example.com",
        password: "secretPass1!",
      });
    });

    await waitFor(() => {
      expect(mockRouterReplace).toHaveBeenCalledWith("/(tabs)/menu");
    });

    expect(alertSpy).not.toHaveBeenCalled();
    alertSpy.mockRestore();
  });

  test("TC-2.2.2: admin signs in and is routed to the admin interface", async () => {
    const alertSpy = jest.spyOn(Alert, "alert").mockImplementation(() => {});
    mockSuccessfulSession("admin@example.com");

    const { getByPlaceholderText, getByText } = render(<SignIn />);

    fireEvent.changeText(getByPlaceholderText("you@example.com"), "admin@example.com");
    fireEvent.changeText(getByPlaceholderText("••••••••"), "adminPass1!");
    fireEvent.press(getByText("Sign In"));

    await waitFor(() => {
      expect(signInWithPassword).toHaveBeenCalledWith({
        email: "admin@example.com",
        password: "adminPass1!",
      });
    });

    await waitFor(() => {
      expect(mockRouterReplace).toHaveBeenCalledWith("/admin/tabs/orders");
    });

    expect(alertSpy).not.toHaveBeenCalled();
    alertSpy.mockRestore();
  });

  test("shows an alert when sign-in fails and does not navigate", async () => {
    const alertSpy = jest.spyOn(Alert, "alert").mockImplementation(() => {});
    signInWithPassword.mockResolvedValue({
      data: { user: null, session: null },
      error: { message: "Invalid login credentials" },
    });

    const { getByPlaceholderText, getByText } = render(<SignIn />);

    fireEvent.changeText(getByPlaceholderText("you@example.com"), "customer@example.com");
    fireEvent.changeText(getByPlaceholderText("••••••••"), "wrong");
    fireEvent.press(getByText("Sign In"));

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalled();
    });

    expect(alertSpy).toHaveBeenCalledWith(
      "Login failed",
      "Invalid email or password. If you just signed up, check your email to confirm your account.",
    );
    expect(mockRouterReplace).not.toHaveBeenCalled();

    alertSpy.mockRestore();
  });
});
