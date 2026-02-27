import DateTimePicker from "@react-native-community/datetimepicker";
import React, { useMemo, useState } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { combineDateAndTime, generateAvailableSlots } from "../utils/schedule";

type Props = {
  value: Date | null;
  onChange: (d: Date | null) => void;

  title?: string;
};

export default function SchedulePicker({
  value,
  onChange,
  title = "Select pickup date & time",
}: Props) {
  const [showDateModal, setShowDateModal] = useState(false);
  const [tempDate, setTempDate] = useState<Date>(() => {
    // default to today
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });

  const selectedDate = useMemo(() => {
    if (!value) return tempDate;
    const d = new Date(value);
    d.setHours(0, 0, 0, 0);
    return d;
  }, [value, tempDate]);

  const selectedTimeLabel = useMemo(() => {
    if (!value) return null;
    const hh = value.getHours().toString().padStart(2, "0");
    const mm = value.getMinutes().toString().padStart(2, "0");
    return `${hh}:${mm}`;
  }, [value]);

  const slots = useMemo(() => {
    return generateAvailableSlots(selectedDate);
  }, [selectedDate]);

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

      {/* Date row */}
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

      {/* Time slots */}
      <View style={{ gap: 8 }}>
        <Text style={{ fontSize: 14, color: "#666" }}>Time</Text>

        {slots.length === 0 ? (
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

      {/* Date modal */}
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
            style={{ backgroundColor: "#fff", borderRadius: 16, padding: 16 }}
          >
            <Text style={{ fontSize: 16, fontWeight: "700", marginBottom: 8 }}>
              Pick a date
            </Text>
            <DateTimePicker
              value={selectedDate}
              mode="date"
              display="inline"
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
