import { fireEvent, render, waitFor, act } from "@testing-library/react-native";
import CreateItem from '../src/app/admin/tabs/menu-editor/create-item';
import * as ImagePicker from 'expo-image-picker';
import { Alert } from "react-native";
import AdminProvider, { useAdminContext } from '../src/context/adminContext';
import { useLocalSearchParams } from "expo-router";
import { supabase } from '@/lib/supabase';

jest.spyOn(Alert, 'alert');

describe("Admin menu item creation/modification unit tests", () => {
    //reset the UI interactions before each test
    beforeEach(() => {
        jest.clearAllMocks();

        useLocalSearchParams.mockResolvedValue({});
        supabaseMocks.mockRange.mockResolvedValue({data: [], error: null});
        supabaseMocks.mockInsert.mockResolvedValue({data: [], error: null});
        supabaseMocks.mockUpload.mockResolvedValue({data: [], error: null});
        ImagePicker.requestMediaLibraryPermissionsAsync.mockResolvedValue({status: "granted", granted: true});
        ImagePicker.launchImageLibraryAsync.mockResolvedValue({
            canceled: false,
            assets: [{ uri: "file://mock-image.jpg" }],
            base64: "mockBase64String"
        });
        
    });

    test("An alert shows when attemping to upload menu item", async () => {

        const { getByTestId } = render(
            <AdminProvider value={{items: [], setItems: jest.fn()}}>
                <CreateItem id={null} />
            </AdminProvider>
        );

        fireEvent.changeText(getByTestId("name"), "Cookie");
        fireEvent.changeText(getByTestId("description"), "A warm cookie");
        fireEvent.changeText(getByTestId("price"), "1.00");
        fireEvent.press(getByTestId("item-image"));
        fireEvent.press(getByTestId("nutrition-label"));
        fireEvent.press(getByTestId("submit"));

        await waitFor(() => {
            expect(Alert.alert).toHaveBeenCalledWith("Confirm", "Are you sure you want to upload this item?", expect.anything());
        });
    });

    test("An alert shows when one or more fields are missing", async () => {
        const { getByTestId } = render(
            <AdminProvider value={{items: [], setItems: jest.fn()}}>
                <CreateItem id={null} />
            </AdminProvider>
        );

        fireEvent.press(getByTestId("submit"));

        //get the latest alert call and the array of buttons
        const latestAlertCall = Alert.alert.mock.calls[0];
        const alertButtons = latestAlertCall[2];
        const confirmButton = alertButtons.find(button => button.text === 'Upload Item');
        confirmButton.onPress()

        await waitFor(() => {
            expect(Alert.alert).toHaveBeenCalledWith("Missing fields", "One or more fields are missing data");
        });
    });

    test("An alert shows upon a successful item creation", async () => {
        const { getByTestId } = render(
            <AdminProvider value={{items: [], setItems: jest.fn()}}>
                <CreateItem id={null} />
            </AdminProvider>
        );

        fireEvent.changeText(getByTestId("name"), "Cookie");
        fireEvent.changeText(getByTestId("description"), "A warm cookie");
        fireEvent.changeText(getByTestId("price"), "2.00");

        await act(async () => {
            fireEvent.press(getByTestId("item-image"));
            fireEvent.press(getByTestId("nutrition-label"));
        })
        fireEvent.press(getByTestId("submit"));

        //get the latest alert call and the array of buttons
        const latestAlertCall = Alert.alert.mock.calls[0];
        const alertButtons = latestAlertCall[2];
        const confirmButton = alertButtons.find(button => button.text === 'Upload Item');
        await act(async () => {
            await confirmButton.onPress();
        });

        await waitFor(() => {
            expect(Alert.alert).toHaveBeenCalledWith("Upload success!", `Cookie has been sucessfully created.`);
        });
    });

    test("The item's information can be cleared using the clear item button.", async () => {
        const { getByTestId } = render(
            <AdminProvider value={{items: [], setItems: jest.fn()}}>
                <CreateItem id={null} />
            </AdminProvider>
        );

        fireEvent.changeText(getByTestId("name"), "Cookie");
        fireEvent.changeText(getByTestId("description"), "A warm cookie");
        fireEvent.changeText(getByTestId("price"), "2.00");
        fireEvent.press(getByTestId("clear"));

        //get the latest alert call and the array of buttons
        const latestAlertCall = Alert.alert.mock.calls[0];
        const alertButtons = latestAlertCall[2];
        const clearButton = alertButtons.find(button => button.text === 'Clear Item');
        await act(async () => {
            await clearButton.onPress();
        });

        await waitFor(() => {
            expect(getByTestId("name").props.value).toBe("");
            expect(getByTestId("description").props.value).toBe("");
            expect(getByTestId("price").props.value).toBe("");
        });
    });
});