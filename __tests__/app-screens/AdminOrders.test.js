import { fireEvent, render, waitFor } from '@testing-library/react-native';
import React from 'react';
import { Alert } from 'react-native';

const mockOrders = [
  {
    id: 1,
    status: 'pending',
    user_id: '123',
    users_view: { email: 'test@test.com' },
    created_at: new Date().toISOString(),
    pickup_at: new Date().toISOString(),
    order_items: [],
  },
];
const mockLoadOrders = jest.fn().mockResolvedValue({ data: mockOrders, error: null });
const mockUpdateSelect = jest
  .fn()
  .mockResolvedValue({ data: [{ ...mockOrders[0], status: 'approved' }], error: null });
const mockUpdateEq = jest.fn(() => ({ select: mockUpdateSelect }));
const mockUpdate = jest.fn(() => ({ eq: mockUpdateEq }));

jest.mock('@/lib/supabase', () => ({
  supabase: {
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        order: mockLoadOrders,
      })),
      update: mockUpdate,
    })),
  },
}));

jest.mock('@/lib/notifications', () => ({
  sendOrderStatusNotification: jest.fn().mockResolvedValue({
    attempted: 1,
    sent: 1,
  }),
}));

jest.mock('expo-router', () => {
  const React = require('react');
  return {
    Stack: {
      Screen: () => null,
    },
  };
});

import AdminOrdersScreen from '../../src/app/admin/tabs/orders';

describe('Admin Orders tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('approve order works via alert', async () => {
    const alertMock = jest.spyOn(Alert, 'alert').mockImplementation(() => {});

    const { getByText } = render(<AdminOrdersScreen />);

    // press the order card
    await waitFor(() => {
      fireEvent.press(getByText('Order #1'));
    });

    // get alert buttons
    const alertButtons = alertMock.mock.calls[0][2];

    const approveButton = alertButtons.find(
      (b) => b.text === 'Approve Order'
    );

    await approveButton.onPress();

    await waitFor(() => {
      expect(mockUpdateEq).toHaveBeenCalled();
    });

    alertMock.mockRestore();
  });

  test('reject order works via alert', async () => {
    const alertMock = jest.spyOn(Alert, 'alert').mockImplementation(() => {});

    const { getByText } = render(<AdminOrdersScreen />);

    await waitFor(() => {
      fireEvent.press(getByText('Order #1'));
    });

    const alertButtons = alertMock.mock.calls[0][2];

    const rejectButton = alertButtons.find(
      (b) => b.text === 'Reject Order'
    );

    await rejectButton.onPress();

    await waitFor(() => {
      expect(mockUpdateEq).toHaveBeenCalled();
    });

    alertMock.mockRestore();
  });

  test('complete order works via alert', async () => {
    const alertMock = jest.spyOn(Alert, 'alert').mockImplementation(() => {});

    const { getByText } = render(<AdminOrdersScreen />);

    await waitFor(() => {
      fireEvent.press(getByText('Order #1'));
    });

    const alertButtons = alertMock.mock.calls[0][2];

    const completeButton = alertButtons.find(
      (b) => b.text === 'Complete Order'
    );

    await completeButton.onPress();

    await waitFor(() => {
      expect(mockUpdateEq).toHaveBeenCalled();
    });

    alertMock.mockRestore();
  });
});
