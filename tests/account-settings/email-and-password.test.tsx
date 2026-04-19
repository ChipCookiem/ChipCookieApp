/**
 * TC-2.9.1 — Change email (Supabase update + navigation to verify email).
 * TC-2.9.2 — Change password (Supabase update + success alert).
 *
 * The app does not show an "Email Changed!" alert; on success it routes to /verifyEmail.
 * Spec "Error changing email" is implemented as "Your email was not updated...".
 */
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { Alert } from "react-native";
import AccountSettings from "@/src/app/accountsettings";
import { supabase } from "@/lib/supabase";

jest.mock("@/lib/supabase", () => ({
  supabase: {
    auth: {
      updateUser: jest.fn(),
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

jest.mock("expo-linking", () => ({
  createURL: jest.fn((path: string) => `https://chipcookie.test/${path}`),
}));

jest.mock("@expo/vector-icons", () => ({
  Ionicons: "Ionicons",
}));

const updateUser = supabase.auth.updateUser as jest.Mock;

describe("Account settings", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    updateUser.mockResolvedValue({ data: {}, error: null });
  });

  test("TC-2.9.1: update email calls Supabase and navigates to verify email", async () => {
    const alertSpy = jest.spyOn(Alert, "alert").mockImplementation(() => {});

    const { getByPlaceholderText, getByText } = render(<AccountSettings />);

    fireEvent.changeText(getByPlaceholderText("you@example.com"), "user@old.com");
    fireEvent.changeText(getByPlaceholderText("new@example.com"), "user@new.com");
    fireEvent.press(getByText("Update email"));

    await waitFor(() => {
      expect(updateUser).toHaveBeenCalled();
    });

    expect(updateUser).toHaveBeenCalledWith(
      { email: "user@new.com" },
      {
        emailRedirectTo: expect.stringMatching(/verifyEmail$/),
      },
    );

    await waitFor(() => {
      expect(mockRouterReplace).toHaveBeenCalledWith({
        pathname: "/verifyEmail",
        params: { email: "user@new.com" },
      });
    });

    expect(alertSpy).not.toHaveBeenCalled();
    alertSpy.mockRestore();
  });

  test("TC-2.9.1: email update failure shows an error alert and does not navigate", async () => {
    const alertSpy = jest.spyOn(Alert, "alert").mockImplementation(() => {});
    updateUser.mockResolvedValueOnce({
      data: null,
      error: { message: "Email already in use" },
    });

    const { getByPlaceholderText, getByText } = render(<AccountSettings />);

    fireEvent.changeText(getByPlaceholderText("you@example.com"), "user@old.com");
    fireEvent.changeText(getByPlaceholderText("new@example.com"), "taken@example.com");
    fireEvent.press(getByText("Update email"));

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalled();
    });

    expect(alertSpy).toHaveBeenCalledWith(
      "Your email was not updated. Please try again later.",
      "Email already in use",
    );
    expect(mockRouterReplace).not.toHaveBeenCalled();

    alertSpy.mockRestore();
  });

  test("TC-2.9.2: update password calls Supabase and shows success alert", async () => {
    const alertSpy = jest.spyOn(Alert, "alert").mockImplementation(() => {});

    const { getAllByPlaceholderText, getByText } = render(<AccountSettings />);

    const passwordFields = getAllByPlaceholderText("••••••••");
    expect(passwordFields.length).toBeGreaterThanOrEqual(3);

    fireEvent.changeText(passwordFields[0]!, "Oldpass1!");
    fireEvent.changeText(passwordFields[1]!, "Newpass1!");
    fireEvent.changeText(passwordFields[2]!, "Newpass1!");

    fireEvent.press(getByText("Update password"));

    await waitFor(() => {
      expect(updateUser).toHaveBeenCalledWith({ password: "Newpass1!" });
    });

    expect(alertSpy).toHaveBeenCalledWith("Password changed!");

    alertSpy.mockRestore();
  });

  test("TC-2.9.2: mismatched new passwords show an alert and do not call Supabase", () => {
    const alertSpy = jest.spyOn(Alert, "alert").mockImplementation(() => {});

    const { getAllByPlaceholderText, getByText } = render(<AccountSettings />);

    const passwordFields = getAllByPlaceholderText("••••••••");
    fireEvent.changeText(passwordFields[0]!, "Oldpass1!");
    fireEvent.changeText(passwordFields[1]!, "Newpass1!");
    fireEvent.changeText(passwordFields[2]!, "Other1!");

    fireEvent.press(getByText("Update password"));

    expect(alertSpy).toHaveBeenCalledWith(
      "Passwords don't match",
      "New and confirm password must match.",
    );
    expect(updateUser).not.toHaveBeenCalled();

    alertSpy.mockRestore();
  });
});
