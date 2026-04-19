/**
 * T-2.15.1 — Admin scheduling: save CLOSED start/end + note via schedule_rules;
 * customer picker shows no slots when the day is fully blocked.
 */
import React from "react";
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react-native";
import { Alert } from "react-native";
import AdminScheduleScreen from "@/src/app/admin/tabs/schedule";
import SchedulePicker from "@/src/components/UserPickupScheduler";
import * as scheduleService from "../../src/utils/scheduleService";

const mockRules: scheduleService.ScheduleRule[] = [];

jest.mock("../../src/utils/scheduleService", () => {
  const actual = jest.requireActual("../../src/utils/scheduleService");
  return {
    ...actual,
    addScheduleRule: jest.fn(),
    fetchScheduleRulesUpcoming: jest.fn(),
    deleteScheduleRule: jest.fn().mockResolvedValue(undefined),
    fetchClosedRulesForDate: jest.fn(),
    fetchOrderCountsForDay: jest.fn(),
  };
});

jest.mock("@/lib/supabase", () => ({
  getSessionSafe: jest
    .fn()
    .mockResolvedValue({ data: { session: { user: { id: "admin-1" } } } }),
  supabase: {},
}));

jest.mock("@react-native-community/datetimepicker", () => {
  const { View } = require("react-native");
  return function MockDateTimePicker() {
    return <View />;
  };
});

jest.mock("react-native-safe-area-context", () => ({
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
}));

const addScheduleRule = scheduleService.addScheduleRule as jest.MockedFunction<
  typeof scheduleService.addScheduleRule
>;
const fetchScheduleRulesUpcoming =
  scheduleService.fetchScheduleRulesUpcoming as jest.MockedFunction<
    typeof scheduleService.fetchScheduleRulesUpcoming
  >;
const fetchClosedRulesForDate =
  scheduleService.fetchClosedRulesForDate as jest.MockedFunction<
    typeof scheduleService.fetchClosedRulesForDate
  >;
const fetchOrderCountsForDay =
  scheduleService.fetchOrderCountsForDay as jest.MockedFunction<
    typeof scheduleService.fetchOrderCountsForDay
  >;

describe("T-2.15.1 Admin scheduling — save closed time", () => {
  jest.setTimeout(20_000);

  const alertSpy = jest.spyOn(Alert, "alert");

  beforeEach(() => {
    jest.clearAllMocks();
    alertSpy.mockClear();
    mockRules.length = 0;
    fetchScheduleRulesUpcoming.mockImplementation(async () => [...mockRules]);
    addScheduleRule.mockImplementation(async (p) => {
      const row: scheduleService.ScheduleRule = {
        id: `rule-${mockRules.length}`,
        type: p.type,
        start_at: p.start_at,
        end_at: p.end_at,
        note: p.note ?? null,
      };
      mockRules.push(row);
      return row;
    });
  });

  afterAll(() => {
    alertSpy.mockRestore();
  });

  test("persists CLOSED window with note, refreshes list, and shows success alert", async () => {
    render(<AdminScheduleScreen />);

    await waitFor(() => {
      expect(fetchScheduleRulesUpcoming).toHaveBeenCalled();
    });

    fireEvent.changeText(
      screen.getByPlaceholderText("Note (optional)"),
      "test closed time",
    );
    fireEvent.press(screen.getByText("Save Closed Time"));

    await waitFor(() => {
      expect(addScheduleRule).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "CLOSED",
          note: "test closed time",
        }),
      );
    });

    const payload = addScheduleRule.mock.calls[0][0];
    expect(payload.start_at).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(payload.end_at).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(payload.end_at > payload.start_at).toBe(true);

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith("Saved", "Closed time added.");
    });

    await waitFor(() => {
      expect(screen.getByText("test closed time")).toBeTruthy();
    });

    expect(screen.getByText("Closed Times")).toBeTruthy();
  });
});

describe("T-2.15.1 — customer pickup schedule (closed day)", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 3, 12, 8, 0, 0, 0));
    fetchClosedRulesForDate.mockResolvedValue([
      {
        id: "c1",
        type: "CLOSED",
        start_at: new Date(2026, 3, 12, 0, 0, 0, 0).toISOString(),
        end_at: new Date(2026, 3, 12, 23, 59, 59, 999).toISOString(),
        note: null,
      },
    ]);
    fetchOrderCountsForDay.mockResolvedValue({});
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test("shows “No times available for this date.” when all slots fall in a closed window", async () => {
    const onChange = jest.fn();
    render(<SchedulePicker value={null} onChange={onChange} />);

    await waitFor(() => {
      expect(
        screen.getByText("No times available for this date."),
      ).toBeTruthy();
    });

    expect(fetchClosedRulesForDate).toHaveBeenCalled();
  });
});
