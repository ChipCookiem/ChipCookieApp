import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import AccountSettings from '../src/app/accountsettings';



jest.spyOn(Alert, 'alert');

describe('Change email in account settings - email not valid', ()=>{
    beforeEach(()=>{
        jest.clearAllMocks();
});

test('Shows error if old email is not valid.', async()=>{
    global.supabaseMocks.mockUpdateUser.mockResolvedValue({
        data: null,
        error: {message: 'invalid email'}
    });
    
    const { getByPlaceholderText, getByText } = render(<AccountSettings />);
    
    const currentemail = getByPlaceholderText('you@example.com');
    const newEmail = getByPlaceholderText('new@example.com');
    const updateButton = getByText ('Update email');

    fireEvent.changeText(currentemail, 'test@test.com');
    fireEvent.changeText(newEmail, 'invalid-email');

    fireEvent.press(updateButton);

    await waitFor(()=>{
    expect(Alert.alert).toHaveBeenCalledWith(
        'Your email was not updated. Please try again later.',
        expect.any(String)
    );
});
});
});

describe('Password matching', ()=>{
    beforeEach(()=>{
    
    jest.clearAllMocks();
});

test('Show error when passwords do not match', async()=>{
    const { getAllByPlaceholderText, getByText } = render(<AccountSettings />);

    const passwordInputs = getAllByPlaceholderText('••••••••');
    const password = passwordInputs [0];
    const newPassword = passwordInputs[1];
    const confirmNewPassword = passwordInputs[2];
    const submitButton = getByText ('Update password');


    fireEvent.changeText(password, 'Currentpass1')
    fireEvent.changeText(newPassword, 'Password827!');
    fireEvent.changeText(confirmNewPassword, 'PASSWORD647$');

    fireEvent.press(submitButton);

    await waitFor(()=>{
    expect(Alert.alert).toHaveBeenCalledWith(
        "Passwords don't match",
        "New and confirm password must match."
    );
});    
});
});


describe('Empty fields', ()=>{
    beforeEach(()=>{
    
    jest.clearAllMocks();
});

test('Show alert when firlds are empty', ()=>{
    const { getByText } = render(<AccountSettings />);

    const submitButton= getByText('Update password');

    fireEvent.press(submitButton);

    expect(Alert.alert).toHaveBeenCalledWith(
        'Missing fields',
        'Please fill in all password fields.'
    );
});

});


