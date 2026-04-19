/**
 * TC-2.1.1 — Sign up: user registration.
 *
 * Unit scope: form submission calls Supabase signUp with the expected payload and
 * navigates to email verification. Confirming a row in `auth.users` is manual / E2E.
 */
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { Alert } from "react-native";
import Signup from "@/src/app/signup";
import { supabase } from "@/lib/supabase";

jest.mock("@/lib/supabase", () => ({
  supabase: {
    auth: {
      signUp: jest.fn(),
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

const signUp = supabase.auth.signUp as jest.Mock;

describe("Sign up — user registration", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    signUp.mockResolvedValue({ data: { user: {} }, error: null });
  });

  test("submits TC-2.1.1 fields, signs up via Supabase, and goes to verify email", async () => {
    const alertSpy = jest.spyOn(Alert, "alert").mockImplementation(() => {});

    const { getByPlaceholderText, getByText } = render(<Signup />);

    fireEvent.changeText(getByPlaceholderText("First name"), "John");
    fireEvent.changeText(getByPlaceholderText("Last name"), "Smith");
    fireEvent.changeText(getByPlaceholderText("you@example.com"), "jsmith@example.com");
    fireEvent.changeText(getByPlaceholderText("••••••••"), "Password!1");

    fireEvent.press(getByText("Sign Up"));

    await waitFor(() => {
      expect(signUp).toHaveBeenCalled();
    });

    expect(signUp).toHaveBeenCalledWith({
      email: "jsmith@example.com",
      password: "Password!1",
      options: {
        data: { first_name: "John", last_name: "Smith" },
        emailRedirectTo: expect.any(String),
      },
    });

    await waitFor(() => {
      expect(mockRouterReplace).toHaveBeenCalledWith({
        pathname: "/verifyEmail",
        params: { email: "jsmith@example.com" },
      });
    });

    expect(alertSpy).not.toHaveBeenCalled();

    alertSpy.mockRestore();
  });

  test("shows an alert when signUp returns an error and does not navigate", async () => {
    const alertSpy = jest.spyOn(Alert, "alert").mockImplementation(() => {});
    signUp.mockResolvedValueOnce({
      data: { user: null },
      error: { message: "Email already registered" },
    });

    const { getByPlaceholderText, getByText } = render(<Signup />);

    fireEvent.changeText(getByPlaceholderText("First name"), "John");
    fireEvent.changeText(getByPlaceholderText("Last name"), "Smith");
    fireEvent.changeText(getByPlaceholderText("you@example.com"), "jsmith@example.com");
    fireEvent.changeText(getByPlaceholderText("••••••••"), "Password!1");

    fireEvent.press(getByText("Sign Up"));

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalled();
    });

    expect(alertSpy).toHaveBeenCalledWith(
      "Sign up failed",
      "Email already registered",
    );
    expect(mockRouterReplace).not.toHaveBeenCalled();

    alertSpy.mockRestore();
  });
});
