import { fireEvent, render } from '@testing-library/react-native';
import { Alert } from 'react-native';
import KeyboardAvoidingComponent from '../src/app/help';

describe('Help page screen unit tests', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('show alert when feedback exceeds 50 words', () => {
        const alertMock = jest.spyOn(Alert, 'alert').mockImplementation(() => {});

        const { getByPlaceholderText, getByText } = render(<KeyboardAvoidingComponent />);
        
        const feedbackBox = getByPlaceholderText('Type here');
        const submitButton = getByText('Submit');

        const longFeedback = Array(51).fill('word').join(' ');

        fireEvent.changeText(feedbackBox, longFeedback);
        fireEvent.press(submitButton);

        expect(alertMock).toHaveBeenCalledWith(
            'You can type a maximum of 50 words.'
        );

        alertMock.mockRestore();
    });
});