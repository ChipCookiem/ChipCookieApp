/**
 * TC-2.10.1 — Admin reviews: approve, decline, delete
 * Exercises Approve → Decline → Delete on one review; checks alerts and UI status / removal.
 */

import React from "react";
import { Alert } from "react-native";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

type ReviewRow = {
  id: number;
  email: string;
  created_at: string;
  item: string;
  rating: number;
  feedback: string;
  options: Record<string, boolean>;
  status: string;
};

const mockReviewRows: ReviewRow[] = [];

function seedReview() {
  mockReviewRows.length = 0;
  mockReviewRows.push({
    id: 1,
    email: "customer@example.com",
    created_at: "2026-04-20T12:00:00.000Z",
    item: "Chocolate Chip",
    rating: 5,
    feedback: "Excellent cookie",
    options: { freshCookies: true },
    status: "pending",
  });
}

jest.mock("@/lib/supabase", () => ({
  supabase: {
    from: jest.fn((table: string) => {
      if (table !== "reviews") {
        return {
          select: () => ({
            order: () => Promise.resolve({ data: [], error: null }),
          }),
        };
      }
      return {
        select: () => ({
          order: () =>
            Promise.resolve({
              data: mockReviewRows.map((r) => ({ ...r })),
              error: null,
            }),
        }),
        update: (patch: Record<string, unknown>) => ({
          eq: (_col: string, id: unknown) => {
            const row = mockReviewRows.find((r) => r.id === id);
            if (row) {
              Object.assign(row, patch);
            }
            return Promise.resolve({ error: null });
          },
        }),
        delete: () => ({
          eq: (_col: string, id: unknown) => {
            const idx = mockReviewRows.findIndex((r) => r.id === id);
            if (idx >= 0) {
              mockReviewRows.splice(idx, 1);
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

import AdminReviews from "../../src/app/adminreviews";

const safeAreaMetrics = {
  insets: { top: 0, right: 0, bottom: 0, left: 0 },
  frame: { x: 0, y: 0, width: 390, height: 844 },
};

describe("TC-2.10.1 — Approve / decline / delete reviews", () => {
  beforeEach(() => {
    seedReview();
    jest.spyOn(Alert, "alert").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("approve then decline then delete each show the expected alert and update state", async () => {
    const { findByText, getByText, queryByText } = render(
      <SafeAreaProvider initialMetrics={safeAreaMetrics}>
        <AdminReviews />
      </SafeAreaProvider>,
    );

    await findByText("Reviews Received");
    await findByText(/Excellent cookie/);

    fireEvent.press(getByText("Approve"));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith("Review has been Approved!");
    });
    await findByText(/Status: approved/);

    fireEvent.press(getByText("Decline"));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith("Review has been declined.");
    });
    await findByText(/Status: decline/);

    fireEvent.press(getByText("Delete"));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        "Review deleted",
        "The review was removed.",
      );
    });

    expect(queryByText(/Excellent cookie/)).toBeNull();
    expect(mockReviewRows.length).toBe(0);
  });
});
