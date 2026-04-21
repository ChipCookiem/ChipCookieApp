import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import AdminFeedback from '../src/app/adminfeedback';

jest.spyOn(Alert, 'alert');

describe('Delete feedback', () => {
  beforeEach(() => {
    jest.clearAllMocks();


    supabaseMocks.mockOrder.mockResolvedValue({
        data: [{
            id: '1',
            message: 'Test message',
            created_at: '2026-04-01',
        }],
        error: null
  });

  supabaseMocks.mockDelete.mockResolvedValue({ error: null });
  supabaseMocks.mockUpdateSelect.mockResolvedValue({ data: [], error: null });
});


  test('Deletes feedback and shows success alert', async()=>{
    const {findByText}= render(<AdminFeedback/>);

    const deleteButton = await findByText ('Delete');

    fireEvent.press(deleteButton);

  });





  test('Send message and show an alert', async()=>{
    const { findByPlaceholderText, findByText}= render(<AdminFeedback/>);

    const input = await findByPlaceholderText ('Type here');
    const submit = await findByText('Send Message');

    fireEvent.changeText (input, 'This is a reply to a users message');
    fireEvent.press(submit);
    
    await waitFor (()=>{
    expect(Alert.alert).toHaveBeenCalledWith(
        'Message sent!',
    )
});
  });
  });




