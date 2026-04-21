import { fireEvent, render, waitFor, act } from "@testing-library/react-native";
import { Alert } from "react-native";
import { supabase } from '@/lib/supabase';
import OrdersScreen from '../src/app/admin/tabs/orders';
import { mockedOrders } from "../jest.setup";

describe("Admin orders screen unit tests", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        supabaseMocks.mockOrder.mockResolvedValue({data: mockedOrders, error: null});
        supabaseMocks.mockUpdateSelect.mockResolvedValue({
            data: [{ ...mockedOrders[0], status: "approved" }],
            error: null
        });
        supabaseMocks.mockMaybeSingle.mockResolvedValue( { error: null } );
    });

    test("UI reflects order status changes", async () => {
        jest.spyOn(Alert, "alert");
        const { findByTestId, getByTestId } = render(<OrdersScreen />);
        
        const card = await findByTestId("order-1-card");

        act(() => {
            fireEvent.press(card);
        });

        const latestAlertCall = Alert.alert.mock.calls[0];
        const alertButtons = latestAlertCall[2];
        const approveButton = alertButtons.find(button => button.text === "Approve Order");

        await act(async () => {
            await approveButton.onPress();
        });

        await waitFor(() => {
            expect(getByTestId("order-1-status")).toHaveTextContent("approved");
        });
    });

    test("Admin order searching by customer email", async () => {
        const { getByTestId } = render(<OrdersScreen />);

        const email = "test1@example.com";
        fireEvent.changeText(getByTestId("search-bar"), email);


        await waitFor(() => {
            let result = true;
            const orders = getByTestId("orders-list").props.data;

            for (const order of orders) {
                if (order.users_view.email !== email) {
                    result = false;
                    break;
                }
            }
            expect(result).toBe(true);
        })
    });

    test("Admin order filtering by customer order status", async () => {
        const { getByTestId, findByTestId, findByRole, getByText } = render(<OrdersScreen />);
        
        //wait for orders to appear on the screen
        await findByTestId("order-1-card");

        // tap the drop down and wait for the UI to display the drop down options
        act(() => {
            fireEvent.press(getByText("No Filter"));
        })

        // tap the "Cancelled" drop down option and wait for the UI to reflect that choice
        act(() => {
            fireEvent.press(getByText("Cancelled"));
        })
        
        await waitFor(() => {
            let result = true;
            const orders = getByTestId("orders-list").props.data;

            for (const order of orders) {
                if (order.status !== "cancelled") {
                    result = false;
                    break;
                }
            }
            expect(result).toBe(true);
        })
    });

    test("Admin order filtering by customer order status", async () => {
        const { getByTestId, findByTestId, findByRole, getByText } = render(<OrdersScreen />);
        
        //wait for orders to appear on the screen
        await findByTestId("order-1-card");

        // tap the drop down and wait for the UI to display the drop down options
        act(() => {
            fireEvent.press(getByText("Newest Orders First"));
        })

        // tap the "Cancelled" drop down option and wait for the UI to reflect that choice
        act(() => {
            fireEvent.press(getByText("Largest Orders First"));
        })
        
        await waitFor(() => {
            let result = true;
            const orders = getByTestId("orders-list").props.data;
            let prev = orders[0].order_items.reduce((total, item) => total + item.quantity, 0);

            for (const order of orders) {
                currentTotalQuantity = order.order_items.reduce((total, item) => total + item.quantity, 0);
                if (currentTotalQuantity > prev) {
                    result = false;
                    break;
                }
                prev = currentTotalQuantity;
            }
            expect(result).toBe(true);
        })
    });
});