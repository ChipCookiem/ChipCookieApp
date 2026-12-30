import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

const mockUpdateUser = jest.fn();
const mockResetPasswordForEmail = jest.fn();
const mockGetSessionSafe = jest.fn();

jest.mock('@/lib/supabase', () => ({
  getSessionSafe: (...args) => mockGetSessionSafe(...args),
  supabase: {
    auth: {
      updateUser: (...args) => mockUpdateUser(...args),
      resetPasswordForEmail: (...args) => mockResetPasswordForEmail(...args),
    },
  },
}));

jest.mock('expo-router', () => ({
  router: {
    replace: jest.fn(),
    back: jest.fn(),
  },
}));

jest.mock('expo-linking', () => ({
  createURL: jest.fn((path) => `chipcookie://${path}`),
}));

import AccountSettings from '../src/app/accountsettings';

const safeAreaMetrics = {
  insets: { top: 0, right: 0, bottom: 0, left: 0 },
  frame: { x: 0, y: 0, width: 390, height: 844 },
};

jest.spyOn(Alert, 'alert');

describe('Change email in account settings - email not valid', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetSessionSafe.mockResolvedValue({
      data: { session: { user: { email: 'test@test.com', user_metadata: {} } } },
    });
    mockUpdateUser.mockResolvedValue({
      data: null,
      error: { message: 'invalid email' },
    });
  });

  test('Shows error if new email is not valid.', async () => {
    const { getByPlaceholderText, getByText, findByTestId } = render(
      <SafeAreaProvider initialMetrics={safeAreaMetrics}>
        <AccountSettings />
      </SafeAreaProvider>,
    );

    await findByTestId('settings-current-email');
    fireEvent.changeText(getByPlaceholderText('new@example.com'), 'invalid-email');
    fireEvent.changeText(getByPlaceholderText('Confirm new email'), 'invalid-email');
    fireEvent.press(getByText('Update email'));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        'Invalid email',
        'Enter a valid new email address.',
      );
    });
    expect(mockUpdateUser).not.toHaveBeenCalled();
  });
});

describe('Password matching', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetSessionSafe.mockResolvedValue({
      data: { session: { user: { email: 'test@test.com', user_metadata: {} } } },
    });
  });

  test('Show error when passwords do not match', async () => {
    const { getAllByPlaceholderText, getByText, findByTestId } = render(
      <SafeAreaProvider initialMetrics={safeAreaMetrics}>
        <AccountSettings />
      </SafeAreaProvider>,
    );

    await findByTestId('settings-current-email');
    const passwordInputs = getAllByPlaceholderText('••••••••');
    fireEvent.changeText(passwordInputs[0], 'Password827!');
    fireEvent.changeText(passwordInputs[1], 'PASSWORD647$');
    fireEvent.press(getByText('Update password'));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        "Passwords don't match",
        'New and confirm password must match.',
      );
    });
  });
});

describe('Empty fields', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetSessionSafe.mockResolvedValue({
      data: { session: { user: { email: 'test@test.com', user_metadata: {} } } },
    });
  });

  test('Show alert when fields are empty', async () => {
    const { getByText, findByTestId } = render(
      <SafeAreaProvider initialMetrics={safeAreaMetrics}>
        <AccountSettings />
      </SafeAreaProvider>,
    );

    await findByTestId('settings-current-email');
    fireEvent.press(getByText('Update password'));

    expect(Alert.alert).toHaveBeenCalledWith(
      'Missing fields',
      'Please fill in all password fields.',
    );
  });
});
