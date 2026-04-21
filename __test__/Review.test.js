import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import Reviews from "../src/app/reviews";

jest.spyOn(Alert, 'alert');

describe('Missing Review Fields', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('shows alert when submitting with empty fields', async () => {
    const { getByText } = render(<Reviews />);
    const submitButton = getByText('Submit');
    
    fireEvent.press(submitButton);

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        'All fields must be filled.'
      );
    });
  });
});