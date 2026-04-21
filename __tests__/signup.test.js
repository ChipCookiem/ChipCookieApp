import { render, fireEvent, waitFor } from "@testing-library/react-native";
import { Alert } from "react-native";
import Signup from '../src/app/signup';

//place all sign up unit tests inside this describe arrow function
describe("Sign up unit tests", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("Alert displays when sign up fields are missing", async () => {
      const { getByPlaceholderText, getByText } = render(<Signup />);

      jest.spyOn(Alert, 'alert');
  
      fireEvent.changeText(getByPlaceholderText("you@example.com"), "jsmith@example.com");
      fireEvent.press(getByText("Sign Up"));
  
  
      await waitFor(() => {
          expect(Alert.alert).toHaveBeenCalledWith("Missing info", "Please fill out all fields.");
      })
  });

  test("Alert displays when password does not meet requirements", async () => {
      const { getByPlaceholderText, getByText } = render(<Signup />);

      jest.spyOn(Alert, 'alert');
  
      fireEvent.changeText(getByPlaceholderText("First name"), "John");
      fireEvent.changeText(getByPlaceholderText("Last name"), "Smith");
      fireEvent.changeText(getByPlaceholderText("you@example.com"), "jsmith@example.com");
      fireEvent.changeText(getByPlaceholderText("••••••••"), "password");
      fireEvent.press(getByText("Sign Up"));
  
  
      await waitFor(() => {
          expect(Alert.alert).toHaveBeenCalledWith("Password requirements not met", "Use at least 6 characters, one uppercase letter, and one special character.");
      })
  });

  test("Password requirement checkmarks turn green when password is valid", async () => {
    const { getByPlaceholderText, getByTestId } = render(<Signup />);

    fireEvent.changeText(getByPlaceholderText("••••••••"), "Password!1");

    const lengthCheckmark = getByTestId("meets-min-password-length-checkmark");
    const uppercaseLetterCheckmark = getByTestId("has-uppercase-letter-checkmark");
    const specialCharacterCheckmark = getByTestId("has-special-character-checkmark");

    await waitFor(() => {
        [lengthCheckmark, uppercaseLetterCheckmark, specialCharacterCheckmark]
        .map(checkmark => {
            expect(checkmark.props.style).toEqual(
                expect.arrayContaining([
                    expect.objectContaining({ color: "#2F855A" })
                ])
            );
        });
    })
  });
})