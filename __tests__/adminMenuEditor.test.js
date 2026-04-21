import { fireEvent, render, waitFor, act } from "@testing-library/react-native";
import { Alert } from "react-native";
import { supabase } from '@/lib/supabase';
import MenuEditor from '../src/app/admin/tabs/menu-editor/index';

describe("Admin Menu Editor Screen unit tests", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test("Search admin menu editor", async () => {
        const { getByTestId } = render(
                <MenuEditor />
        );

        await waitFor(() => {
            const data = getByTestId("items-list").props.data;
            expect(data.length).toBeGreaterThan(0);
        });

        await act(() => {
            fireEvent.changeText(getByTestId("search-bar"), "cookie");
        });

        await waitFor(() => {
            const data = getByTestId("items-list").props.data;
            let result = true;
            for (const item of data) {
                if (!item.name.toLowerCase().includes("cookie")) {
                    result = false;
                    break;
                }
            }
            expect(result).toBeTruthy();
        });
    });

    test("Delete menu item confirmation alert", async () => {
        jest.spyOn(Alert, "alert");

        const { getByTestId } = render(
            <MenuEditor />
        );
        
        fireEvent.press(getByTestId("Cookie-delete-btn"));
    
        await waitFor(() => {
            expect(Alert.alert).toHaveBeenCalledWith("Confirm", `Are you sure you'd like to delete Cookie?`, expect.anything());
        });
    });
});