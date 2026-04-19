/**
 * T-2.11.1 — Admin feedback: send reply and delete feedback with success/error alerts.
 */
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import React from "react";
import { Alert } from "react-native";
import AdminFeedbackScreen from "@/src/app/adminfeedback";

const mockFeedbackRows: {
  id: number;
  created_at: string;
  message: string;
  reply_message?: string | null;
}[] = [];

let mockUpdateError: { message: string } | null = null;
let mockDeleteError: { message: string } | null = null;

jest.mock("@/lib/supabase", () => ({
  supabase: {
    from: jest.fn(() => ({
      select: jest.fn(() =>
        Promise.resolve({ data: [...mockFeedbackRows], error: null }),
      ),
      update: jest.fn((payload: { reply_message?: string }) => ({
        eq: jest.fn(async (_col: string, idVal: number) => {
          if (mockUpdateError) {
            return { error: mockUpdateError };
          }
          const row = mockFeedbackRows.find((r) => r.id === idVal);
          if (row && payload.reply_message !== undefined) {
            row.reply_message = payload.reply_message;
          }
          return { error: null };
        }),
      })),
      delete: jest.fn(() => ({
        eq: jest.fn(async (_col: string, idVal: number) => {
          if (mockDeleteError) {
            return { error: mockDeleteError };
          }
          const idx = mockFeedbackRows.findIndex((r) => r.id === idVal);
          if (idx >= 0) mockFeedbackRows.splice(idx, 1);
          return { error: null };
        }),
      })),
    })),
  },
}));

jest.mock("expo-router", () => ({
  router: { replace: jest.fn(), push: jest.fn(), back: jest.fn() },
}));

jest.mock("@expo/vector-icons", () => ({
  Ionicons: "Ionicons",
}));

jest.mock("react-native-safe-area-context", () => ({
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
}));

function seedFeedback() {
  mockFeedbackRows.length = 0;
  mockFeedbackRows.push({
    id: 99,
    created_at: "2024-06-01T12:00:00.000Z",
    message: "The cookies were amazing!",
  });
}

describe("Admin feedback — T-2.11.1", () => {
  jest.setTimeout(20_000);

  beforeEach(() => {
    seedFeedback();
    mockUpdateError = null;
    mockDeleteError = null;
    jest.clearAllMocks();
  });

  test("Send Message stores reply and shows Message sent", async () => {
    const alertSpy = jest.spyOn(Alert, "alert").mockImplementation(() => {});

    render(<AdminFeedbackScreen />);

    await waitFor(() => {
      expect(screen.getByText(/The cookies were amazing!/)).toBeTruthy();
    });

    fireEvent.changeText(
      screen.getByPlaceholderText("Type here"),
      "This is a test message",
    );
    fireEvent.press(screen.getByText("Send Message"));

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith("Message sent");
    });

    expect(mockFeedbackRows[0]!.reply_message).toBe("This is a test message");

    alertSpy.mockRestore();
  });

  test("Delete removes feedback and shows Feedback deleted", async () => {
    const alertSpy = jest.spyOn(Alert, "alert").mockImplementation(() => {});

    render(<AdminFeedbackScreen />);

    await waitFor(() => {
      expect(screen.getByText("Delete")).toBeTruthy();
    });

    fireEvent.press(screen.getByText("Delete"));

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith("Feedback deleted");
    });

    expect(mockFeedbackRows).toHaveLength(0);

    await waitFor(() => {
      expect(screen.queryByText(/The cookies were amazing!/)).toBeNull();
    });

    alertSpy.mockRestore();
  });

  test("Send Message shows Error sending message when update fails", async () => {
    mockUpdateError = { message: "Row locked" };
    const alertSpy = jest.spyOn(Alert, "alert").mockImplementation(() => {});

    render(<AdminFeedbackScreen />);

    await waitFor(() => {
      expect(screen.getByPlaceholderText("Type here")).toBeTruthy();
    });

    fireEvent.changeText(
      screen.getByPlaceholderText("Type here"),
      "This is a test message",
    );
    fireEvent.press(screen.getByText("Send Message"));

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith(
        "Error sending message",
        "Row locked",
      );
    });

    expect(mockFeedbackRows[0]!.reply_message).toBeUndefined();

    alertSpy.mockRestore();
  });

  test("Delete shows Error deleting message when delete fails", async () => {
    mockDeleteError = { message: "Permission denied" };
    const alertSpy = jest.spyOn(Alert, "alert").mockImplementation(() => {});

    render(<AdminFeedbackScreen />);

    await waitFor(() => {
      expect(screen.getByText("Delete")).toBeTruthy();
    });

    fireEvent.press(screen.getByText("Delete"));

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith(
        "Error deleting message",
        "Permission denied",
      );
    });

    expect(mockFeedbackRows).toHaveLength(1);

    alertSpy.mockRestore();
  });
});
