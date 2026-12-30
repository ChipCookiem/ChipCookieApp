/**
 * Admin menu editor sold-out control
 * Expected: Each item shows a Sold out button; tapping it saves is_sold_out.
 */

import React from "react";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import { supabase } from "@/lib/supabase";

jest.mock("@/src/context/adminContext", () => {
  const actual = jest.requireActual("@/src/context/adminContext");
  return {
    ...actual,
    __esModule: true,
    default: actual.default,
    useAdminContext: () => ({
      items: [
        {
          id: 1,
          name: "Chocolate Chip",
          price: 3.5,
          is_active: true,
          is_sold_out: false,
          is_deleted: false,
          item_image_url: "https://example.com/images/menu_items/1.png",
          nutrition_label_url: null,
        },
      ],
      setItems: jest.fn(),
    }),
  };
});

import MenuEditor from "../../src/app/admin/tabs/menu-editor/index";

describe("Admin menu editor sold-out control", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (supabase.from as jest.Mock).mockImplementation(() => ({
      update: jest.fn(() => ({
        eq: jest.fn(() => Promise.resolve({ data: null, error: null })),
      })),
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          range: jest.fn(() => Promise.resolve({ data: [], error: null })),
        })),
      })),
    }));
  });

  it("shows a Sold out button and saves the sold-out state", async () => {
    const { getByText, getByTestId } = render(<MenuEditor />);

    expect(getByText("Chocolate Chip")).toBeTruthy();
    expect(getByText("Sold out")).toBeTruthy();

    fireEvent.press(getByTestId("Chocolate Chip-sold-out-btn"));

    await waitFor(() => {
      expect(supabase.from).toHaveBeenCalledWith("menu_items");
    });

    const fromResults = (supabase.from as jest.Mock).mock.results;
    const updateFns = fromResults
      .map((result) => result.value?.update)
      .filter(Boolean);
    expect(updateFns.length).toBeGreaterThan(0);
    expect(updateFns[0]).toHaveBeenCalledWith({ is_sold_out: true });
  });
});
