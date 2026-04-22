import SignIn from '../src/app/signin';
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import { Alert } from "react-native";
import { supabase } from "@/lib/supabase";

describe("Sign in unit tests", () => {
    test("Alert displays when sign in fields are missing", async () => {
        const { getByText } = render(<SignIn />);

        jest.spyOn(Alert, 'alert');
    
        fireEvent.press(getByText("Sign In"));
    
        await waitFor(() => {
            expect(Alert.alert).toHaveBeenCalledWith("Missing info", "Enter email and password.");
        })
    });

    test("Alert displays when sign in credentials are invalid", async () => {
        const { getByText, getByPlaceholderText } = render(<SignIn />);

        jest.spyOn(Alert, 'alert');

        // Mock a failed login
        jest.spyOn(supabase.auth, 'signInWithPassword').mockResolvedValue({
            data: null,
            error: { message: 'Invalid credentials' },
        });
    
        fireEvent.changeText(getByPlaceholderText("you@example.com"), "wrongemail@example.com");
        fireEvent.changeText(getByPlaceholderText("••••••••"), "password");
        fireEvent.press(getByText("Sign In"));
    
        await waitFor(() => {
            expect(Alert.alert).toHaveBeenCalledWith("Login failed", "Invalid credentials");
        })
    });
});