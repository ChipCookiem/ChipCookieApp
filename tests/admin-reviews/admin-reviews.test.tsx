/**
 * T-2.10.1 — Admin reviews: approve, decline, and delete with success/error alerts.
 */
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import React from "react";
import { Alert } from "react-native";
import AdminReviewsScreen from "@/src/app/adminreviews";

const mockReviewRows: {
  id: number;
  email: string;
  created_at: string;
  item: string;
  rating: number;
  feedback: string;
  options: Record<string, boolean>;
  status: string;
}[] = [];

let mockUpdateError: { message: string } | null = null;
let mockDeleteError: { message: string } | null = null;

jest.mock("@/lib/supabase", () => ({
  supabase: {
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        order: jest.fn(() =>
          Promise.resolve({ data: [...mockReviewRows], error: null }),
        ),
      })),
      update: jest.fn((payload: { status: string }) => ({
        eq: jest.fn(async (_col: string, idVal: number) => {
          if (mockUpdateError) {
            return { error: mockUpdateError };
          }
          const row = mockReviewRows.find((r) => r.id === idVal);
          if (row) row.status = payload.status;
          return { error: null };
        }),
      })),
      delete: jest.fn(() => ({
        eq: jest.fn(async (_col: string, idVal: number) => {
          if (mockDeleteError) {
            return { error: mockDeleteError };
          }
          const idx = mockReviewRows.findIndex((r) => r.id === idVal);
          if (idx >= 0) mockReviewRows.splice(idx, 1);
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

function seedReview() {
  mockReviewRows.length = 0;
  mockReviewRows.push({
    id: 42,
    email: "reviewer@example.com",
    created_at: "2024-06-01T12:00:00.000Z",
    item: "Chocolate Chip",
    rating: 5,
    feedback: "Great cookies",
    options: { freshCookies: true },
    status: "pending",
  });
}

describe("Admin reviews — T-2.10.1", () => {
  jest.setTimeout(20_000);

  beforeEach(() => {
    seedReview();
    mockUpdateError = null;
    mockDeleteError = null;
    jest.clearAllMocks();
  });

  test("Approve calls update and shows success alert", async () => {
    const alertSpy = jest.spyOn(Alert, "alert").mockImplementation(() => {});

    render(<AdminReviewsScreen />);

    await waitFor(() => {
      expect(screen.getByText(/reviewer@example.com/)).toBeTruthy();
    });

    fireEvent.press(screen.getByText("Approve"));

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith("Review has been Approved!");
    });

    expect(mockReviewRows[0]!.status).toBe("approved");

    alertSpy.mockRestore();
  });

  test("Decline calls update and shows success alert", async () => {
    const alertSpy = jest.spyOn(Alert, "alert").mockImplementation(() => {});

    render(<AdminReviewsScreen />);

    await waitFor(() => {
      expect(screen.getByText("Decline")).toBeTruthy();
    });

    fireEvent.press(screen.getByText("Decline"));

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith("Review has been declined.");
    });

    expect(mockReviewRows[0]!.status).toBe("decline");

    alertSpy.mockRestore();
  });

  test("Delete removes review and shows success alert", async () => {
    const alertSpy = jest.spyOn(Alert, "alert").mockImplementation(() => {});

    render(<AdminReviewsScreen />);

    await waitFor(() => {
      expect(screen.getByText("Delete")).toBeTruthy();
    });

    fireEvent.press(screen.getByText("Delete"));

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith(
        "Review deleted",
        "The review was removed.",
      );
    });

    expect(mockReviewRows).toHaveLength(0);

    alertSpy.mockRestore();
  });

  test("Approve shows Error alert when the update fails", async () => {
    mockUpdateError = { message: "Not allowed" };
    const alertSpy = jest.spyOn(Alert, "alert").mockImplementation(() => {});

    render(<AdminReviewsScreen />);

    await waitFor(() => {
      expect(screen.getByText("Approve")).toBeTruthy();
    });

    fireEvent.press(screen.getByText("Approve"));

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith("Error", "Not allowed");
    });

    expect(mockReviewRows[0]!.status).toBe("pending");

    alertSpy.mockRestore();
  });

  test("Delete shows Error alert when the delete fails", async () => {
    mockDeleteError = { message: "Database offline" };
    const alertSpy = jest.spyOn(Alert, "alert").mockImplementation(() => {});

    render(<AdminReviewsScreen />);

    await waitFor(() => {
      expect(screen.getByText("Delete")).toBeTruthy();
    });

    fireEvent.press(screen.getByText("Delete"));

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith("Error", "Database offline");
    });

    expect(mockReviewRows).toHaveLength(1);

    alertSpy.mockRestore();
  });
});
