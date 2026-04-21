import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import AdminReviews from '../src/app/adminreviews';

jest.spyOn(Alert, 'alert');

describe('Approve review', () => {
  beforeEach(() => {
    jest.clearAllMocks();


    supabaseMocks.mockOrder.mockResolvedValue({
      data: [{
        id: '123',
        email: 'John1@gmail.com',
        created_at: '2026-04-01',
        item: 'Chocolate Chip',
        rating: 5,
        feedback: 'Best cookies ever!',
        options: {freshCookies: true},
        status: 'pending'
      }],
      error: null,
    });
    supabaseMocks.mockUpdateSelect.mockResolvedValue({
      data: [],
      error: null,
    });
  });


  test('Approves review and shows success alert', async()=>{
    const {findByText}= render(<AdminReviews/>);

    const approveButton = await findByText ('Approve');

    fireEvent.press(approveButton);

    await waitFor(()=>{
    expect(Alert.alert).toHaveBeenCalledWith(
        'Review has been Approved!',
    )
  });
});
});

describe('Delete review', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });


  test('Deletes review and shows success alert', async()=>{
    const {findByText}= render(<AdminReviews/>);

    const deleteButton = findByText ('Delete');

    fireEvent.press(deleteButton);

  });
});