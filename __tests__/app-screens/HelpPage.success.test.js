import { fireEvent, render, waitFor } from '@testing-library/react-native';
import React from 'react';
import { Alert } from 'react-native';

jest.mock('@expo/vector-icons', () => {
  const { View } = require('react-native');
  return {
    Ionicons: () => <View />,
  };
});

const mockOrder = jest.fn().mockResolvedValue({ data: [], error: null });
const mockEq = jest.fn(() => ({ order: mockOrder }));
const mockSelect = jest.fn(() => ({ eq: mockEq }));
const mockInsert = jest.fn().mockResolvedValue({ error: null });

jest.mock('@/lib/supabase', () => ({
  __esModule: true,
  supabase: {
    auth: {
      getUser: jest.fn().mockResolvedValue({
        data: {
          user: { id: '123' },
        },
      }),
    },
    from: jest.fn(() => ({
      select: mockSelect,
      insert: mockInsert,
    })),
  },
  default: {
    auth: {
      getUser: jest.fn().mockResolvedValue({
        data: {
          user: { id: '123' },
        },
      }),
    },
    from: jest.fn(() => ({
      select: mockSelect,
      insert: mockInsert,
    })),
  },
}));

import HelpScreen from '../../src/app/help';

describe('Help page screen unit tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('show alert when feedback exceeds 50 words', async () => {
    const { getByPlaceholderText, getByTestId } = render(<HelpScreen />);
    await waitFor(() => expect(mockOrder).toHaveBeenCalled());
    const feedbackBox = getByPlaceholderText('Enter your feedback');
    const submitButton = getByTestId('submit-feedback');

    const longFeedback = Array(51).fill('word').join(' ');

    fireEvent.changeText(feedbackBox, longFeedback);

    const alertMock = jest.spyOn(Alert, 'alert').mockImplementation(() => {});

    fireEvent.press(submitButton);

    expect(alertMock).toHaveBeenCalledWith(
      'You can type a maximum of 50 words.'
    );

    alertMock.mockRestore();
  });
});
