import { fireEvent, render } from '@testing-library/react-native';
import { Alert } from 'react-native';

jest.spyOn(Alert, 'alert');

describe('Missing Review Fields', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('shows alert when submitting with empty fields', () => {
    const { getByText } = render(<Review />);
    const submitButton = getByText('Submit');
    fireEvent.press(submitButton);

    expect(Alert.alert).toHaveBeenCalledWith(
      'All boxes must be filed.',
      expect.any(String)
    );
    alertMock.mockRestore();
  });
});