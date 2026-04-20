/**
 * TC-2.11.1 — Admin feedback: reply and delete
 * Steps: Enter reply text → Send Message → Delete on same item.
 * Expected: "Message sent" then "Feedback deleted" alerts; DB update/delete invoked.
 */

import React from "react";
import { Alert } from "react-native";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const mockHelpFeedbackRows: {
  id: number;
  message: string;
  created_at: string;
  reply_message?: string;
}[] = [
  {
    id: 1,
    message: "First customer feedback",
    created_at: "2026-04-20T12:00:00.000Z",
  },
];

jest.mock("@/lib/supabase", () => ({
  supabase: {
    from: jest.fn((table: string) => {
      if (table !== "help_feedback") {
        return {
          select: () => Promise.resolve({ data: [], error: null }),
        };
      }
      return {
        select: () =>
          Promise.resolve({
            data: mockHelpFeedbackRows.map((r) => ({ ...r })),
            error: null,
          }),
        update: (patch: Record<string, unknown>) => ({
          eq: (_col: string, id: unknown) => {
            const row = mockHelpFeedbackRows.find((r) => r.id === id);
            if (row && typeof patch.reply_message === "string") {
              row.reply_message = patch.reply_message;
            }
            if (row && patch.status !== undefined) {
              (row as Record<string, unknown>).status = patch.status;
            }
            return Promise.resolve({ error: null });
          },
        }),
        delete: () => ({
          eq: (_col: string, id: unknown) => {
            const idx = mockHelpFeedbackRows.findIndex((r) => r.id === id);
            if (idx >= 0) {
              mockHelpFeedbackRows.splice(idx, 1);
            }
            return Promise.resolve({ error: null });
          },
        }),
      };
    }),
  },
}));

jest.mock("expo-router", () => ({
  router: {
    replace: jest.fn(),
  },
}));

import AdminFeedback from "../../src/app/adminfeedback";

const safeAreaMetrics = {
  insets: { top: 0, right: 0, bottom: 0, left: 0 },
  frame: { x: 0, y: 0, width: 390, height: 844 },
};

describe("TC-2.11.1 — Sending a message and deleting feedback", () => {
  beforeEach(() => {
    mockHelpFeedbackRows.length = 0;
    mockHelpFeedbackRows.push({
      id: 1,
      message: "First customer feedback",
      created_at: "2026-04-20T12:00:00.000Z",
    });
    jest.spyOn(Alert, "alert").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('shows "Message sent" after reply, then "Feedback deleted" after delete', async () => {
    const { findByText, getByPlaceholderText, getByText, queryByText } = render(
      <SafeAreaProvider initialMetrics={safeAreaMetrics}>
        <AdminFeedback />
      </SafeAreaProvider>,
    );

    await findByText("Feedback Received");
    await findByText(/First customer feedback/);

    fireEvent.changeText(
      getByPlaceholderText("Type here"),
      "This is a test message",
    );
    fireEvent.press(getByText("Send Message"));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith("Message sent");
    });

    expect(mockHelpFeedbackRows[0].reply_message).toBe("This is a test message");

    fireEvent.press(getByText("Delete"));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith("Feedback deleted");
    });

    expect(mockHelpFeedbackRows.length).toBe(0);
    expect(queryByText(/First customer feedback/)).toBeNull();
  });
});
