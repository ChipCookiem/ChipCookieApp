import { fireEvent, render } from '@testing-library/react-native';
import { Alert } from 'react-native';
import HelpScreen from '../src/app/help';



describe('Help page screen unit tests', ()=>{
    beforeEach(()=>{
        jest.clearAllMocks();
});

test('show alert when feedback exceeds 50 words', ()=>{
    const {getByPlaceholderText, getByTestId } = render(<HelpScreen/>)
    const feedbackBox = getByPlaceholderText('Enter your feedback');
    const submitButton = getByTestId('submit-feedback');

    const longFeedback = Array(51).fill('word').join(' ');

    fireEvent.changeText(feedbackBox, longFeedback);

    const alertMock = jest.spyOn(Alert, 'alert').mockImplementation(()=>{});

    fireEvent.press(submitButton);

    expect(alertMock).toHaveBeenCalledWith(
        'Feedback cannot exceed 50 words.'
    );
    alertMock.mockRestore();
});
});