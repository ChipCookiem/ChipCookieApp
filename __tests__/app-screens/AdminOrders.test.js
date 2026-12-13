import { fireEvent, render, waitFor } from '@testing-library/react-native';
import React from 'react';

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

  test('accept order updates status', async () => {
    const { getByTestId } = render(<AdminOrdersScreen />);

    await waitFor(() => {
      fireEvent.press(getByTestId('admin-status-accept'));
    });

    await waitFor(() => {
      expect(mockUpdateEq).toHaveBeenCalled();
    });
  });

  test('cancel order updates status', async () => {
    const { getByTestId } = render(<AdminOrdersScreen />);

    await waitFor(() => {
      fireEvent.press(getByTestId('admin-status-cancel'));
    });

    await waitFor(() => {
      expect(mockUpdateEq).toHaveBeenCalled();
    });
  });

  test('start making is shown on pending orders', async () => {
    const { getByTestId } = render(<AdminOrdersScreen />);
    await waitFor(() => {
      expect(getByTestId('admin-status-making')).toBeTruthy();
    });
  });
});
