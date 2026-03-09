import DateTimePicker from "@react-native-community/datetimepicker";
import React, { useEffect, useMemo, useState } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import {
  combineDateAndTime,
  generateAvailableSlots,
} from "../utils/schedule";
import {
  fetchClosedRulesForDate,
  type ScheduleRule,
} from "../utils/scheduleService";

type Props = {
  value: Date | null;
  onChange: (d: Date | null) => void;

  title?: string;
};

function isInClosedWindow(
  slotTime: Date,
  closedRules: ScheduleRule[],
): boolean {
  const t = slotTime.getTime();
  for (const r of closedRules) {
    const start = new Date(r.start_at).getTime();
    const end = new Date(r.end_at).getTime();
    if (t >= start && t < end) return true;
  }
  return false;
}

export default function SchedulePicker({
  value,
  onChange,
  title = "Select pickup date & time",
}: Props) {
  const [showDateModal, setShowDateModal] = useState(false);
  const [tempDate, setTempDate] = useState<Date>(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });

  const [closedRules, setClosedRules] = useState<ScheduleRule[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);

  const selectedDate = useMemo(() => {
    if (!value) return tempDate;
    const d = new Date(value);
    d.setHours(0, 0, 0, 0);
    return d;
  }, [value, tempDate]);

  useEffect(() => {
    let cancelled = false;
    setSlotsLoading(true);
    fetchClosedRulesForDate(selectedDate)
      .then((rules) => {
        if (!cancelled) setClosedRules(rules);
      })
      .catch(() => {
        if (!cancelled) setClosedRules([]);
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

  const slots = useMemo(() => {
    const base = generateAvailableSlots(selectedDate);
    if (closedRules.length === 0) return base;
    return base.filter((timeHHMM) => {
      const slotTime = combineDateAndTime(selectedDate, timeHHMM);
      return !isInClosedWindow(slotTime, closedRules);
    });
  }, [selectedDate, closedRules]);

  useEffect(() => {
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
    const combined = combineDateAndTime(selectedDate, timeHHMM);
    onChange(combined);
  }

  return (
    <View style={{ gap: 12 }}>
      <Text style={{ fontSize: 16, fontWeight: "600" }}>{title}</Text>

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
        <Text style={{ fontSize: 14, color: "#666" }}>Time</Text>

        {slotsLoading ? (
          <Text style={{ color: "#666" }}>Loading…</Text>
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
            style={{ backgroundColor: "#000000", borderRadius: 16, padding: 16 }}
          >
            <Text style={{ fontSize: 16, fontWeight: "700", marginBottom: 8 }}>
              Pick a date
            </Text>
            <DateTimePicker
              value={selectedDate}
              mode="date"
              display="inline"
              minimumDate={new Date()}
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
