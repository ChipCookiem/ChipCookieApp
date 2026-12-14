import {
  LARGE_ORDER_COOKIE_THRESHOLD,
  LARGE_ORDER_LEAD_HOURS,
  leadMinutesForCookieCount,
} from "@/lib/orderRules";
import DateTimePicker from "@react-native-community/datetimepicker";
import React, { useEffect, useMemo, useState } from "react";
import { Modal, Platform, Pressable, ScrollView, Text, View } from "react-native";
import {
  combineDateAndTime,
  DEFAULT_SLOT_OPTIONS,
  generateAvailableSlots,
  isDayClosedForOrders,
  isInClosedWindow,
} from "../utils/schedule";
import {
  fetchClosedRulesForDate,
  fetchOrderCountsForDay,
  type ScheduleRule,
} from "../utils/scheduleService";

type Props = {
  value: Date | null;
  onChange: (d: Date | null) => void;
  cookieCount?: number;
  title?: string;
};

export default function SchedulePicker({
  value,
  onChange,
  cookieCount = 0,
  title = "Select pickup date & time",
}: Props) {
  // `tempDate` drives date selection before a final time is chosen.
  const [showDateModal, setShowDateModal] = useState(false);
  const [tempDate, setTempDate] = useState<Date>(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });

  const [closedRules, setClosedRules] = useState<ScheduleRule[]>([]);
  const [orderCountsBySlot, setOrderCountsBySlot] = useState<Record<string, number>>({});
  const [slotsLoading, setSlotsLoading] = useState(false);

  const minPickupDate = useMemo(() => {
    const leadMs = leadMinutesForCookieCount(cookieCount) * 60 * 1000;
    const min = new Date(Date.now() + leadMs);
    min.setHours(0, 0, 0, 0);
    return min;
  }, [cookieCount]);

  // Date used to fetch rules/capacity and render selectable slots.
  const selectedDate = useMemo(() => {
    if (!value) return tempDate;
    const d = new Date(value);
    d.setHours(0, 0, 0, 0);
    return d;
  }, [value, tempDate]);

  useEffect(() => {
    if (selectedDate.getTime() < minPickupDate.getTime()) {
      setTempDate(minPickupDate);
      onChange(null);
    }
  }, [minPickupDate, selectedDate, onChange]);

  useEffect(() => {
    let cancelled = false;
    setSlotsLoading(true);
    // Load closed windows and per-slot order counts in parallel for this date.
    Promise.all([
      fetchClosedRulesForDate(selectedDate),
      fetchOrderCountsForDay(selectedDate),
    ])
      .then(([rules, counts]) => {
        if (!cancelled) {
          setClosedRules(rules);
          setOrderCountsBySlot(counts);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setClosedRules([]);
          setOrderCountsBySlot({});
        }
      })
      .finally(() => {
        if (!cancelled) setSlotsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedDate]);

  const selectedTimeLabel = useMemo(() => {
    if (!value) return null;
    const hh = value.getHours().toString().padStart(2, "0");
    const mm = value.getMinutes().toString().padStart(2, "0");
    return `${hh}:${mm}`;
  }, [value]);

  const dayClosed = useMemo(
    () => isDayClosedForOrders(selectedDate, closedRules),
    [selectedDate, closedRules],
  );

  const slots = useMemo(() => {
    if (dayClosed) return [];
    const base = generateAvailableSlots(selectedDate, new Date(), {
      ...DEFAULT_SLOT_OPTIONS,
      leadMinutes: leadMinutesForCookieCount(cookieCount),
    });
    return base.filter((timeHHMM) => {
      const slotTime = combineDateAndTime(selectedDate, timeHHMM);
      if (isInClosedWindow(slotTime, closedRules)) return false;
      const count = orderCountsBySlot[timeHHMM] ?? 0;
      if (count >= 2) return false;
      return true;
    });
  }, [selectedDate, closedRules, orderCountsBySlot, cookieCount, dayClosed]);

  useEffect(() => {
    // If schedule data changes and the previously selected time is no longer valid,
    // clear it so checkout cannot submit an unavailable pickup slot.
    if (!value || slotsLoading) return;
    const label =
      value.getHours().toString().padStart(2, "0") +
      ":" +
      value.getMinutes().toString().padStart(2, "0");
    const valueOnSelectedDay =
      value.getFullYear() === selectedDate.getFullYear() &&
      value.getMonth() === selectedDate.getMonth() &&
      value.getDate() === selectedDate.getDate();
    if (!valueOnSelectedDay) return;
    if (!slots.includes(label)) onChange(null);
  }, [slots, slotsLoading, value, selectedDate, onChange]);

  const dateLabel = useMemo(() => {
    const d = selectedDate;
    return d.toLocaleDateString();
  }, [selectedDate]);

  function handlePickTime(timeHHMM: string) {
    // Convert "HH:MM" slot into a real Date on the selected day.
    const combined = combineDateAndTime(selectedDate, timeHHMM);
    onChange(combined);
  }

  return (
    <View style={{ gap: 12 }}>
      {/* Date selector controls which day's slots are queried/rendered. */}
      <Text style={{ fontSize: 16, fontWeight: "600" }}>{title}</Text>
      {cookieCount > LARGE_ORDER_COOKIE_THRESHOLD ? (
        <Text style={{ fontSize: 13, color: "#6B3F1D", fontWeight: "700" }}>
          Orders over {LARGE_ORDER_COOKIE_THRESHOLD} cookies need pickup at least{" "}
          {LARGE_ORDER_LEAD_HOURS} hours later.
        </Text>
      ) : null}

      <Pressable
        onPress={() => setShowDateModal(true)}
        style={{
          padding: 12,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: "#ddd",
          backgroundColor: "#fff",
        }}
      >
        <Text style={{ fontSize: 14, color: "#666" }}>Date</Text>
        <Text style={{ fontSize: 16, fontWeight: "600" }}>{dateLabel}</Text>
      </Pressable>

      <View style={{ gap: 8 }}>
        {/* Horizontal chip list of currently available times for the date above. */}
        <Text style={{ fontSize: 14, color: "#666" }}>Time</Text>

        {slotsLoading ? (
          <Text style={{ color: "#666" }}>Loading…</Text>
        ) : dayClosed ? (
          <Text style={{ color: "crimson", fontWeight: "700" }}>
            ChipCookie is not taking orders on this day.
          </Text>
        ) : slots.length === 0 ? (
          <Text style={{ color: "crimson" }}>
            No times available for this date.
          </Text>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8 }}
          >
            {slots.map((t) => {
              const isSelected = selectedTimeLabel === t;
              return (
                <Pressable
                  key={t}
                  onPress={() => handlePickTime(t)}
                  style={{
                    paddingVertical: 10,
                    paddingHorizontal: 12,
                    borderRadius: 999,
                    borderWidth: 1,
                    borderColor: isSelected ? "#111" : "#ddd",
                    backgroundColor: isSelected ? "#111" : "#fff",
                  }}
                >
                  <Text
                    style={{
                      color: isSelected ? "#fff" : "#111",
                      fontWeight: "600",
                    }}
                  >
                    {t}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        )}
      </View>

      <Modal
        visible={showDateModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDateModal(false)}
      >
        <Pressable
          onPress={() => setShowDateModal(false)}
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.4)",
            justifyContent: "center",
            padding: 20,
          }}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={{ backgroundColor: "#F3E7D3", borderRadius: 16, padding: 16 }}
          >
            <Text style={{ fontSize: 16, fontWeight: "700", marginBottom: 8, color: "#3B2A1A" }}>
              Pick a date
            </Text>
            <DateTimePicker
              value={selectedDate}
              mode="date"
              display={Platform.OS === "ios" ? "inline" : "default"}
              minimumDate={minPickupDate}
              onChange={(_, date) => {
                if (!date) return;
                const d = new Date(date);
                d.setHours(0, 0, 0, 0);
                setTempDate(d);

                onChange(null);
              }}
            />
            <Pressable
              onPress={() => setShowDateModal(false)}
              style={{
                marginTop: 12,
                paddingVertical: 12,
                borderRadius: 12,
                backgroundColor: "#111",
                alignItems: "center",
              }}
            >
              <Text style={{ color: "#fff", fontWeight: "700" }}>Done</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
