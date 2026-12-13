import DateTimePicker from "@react-native-community/datetimepicker";
import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { closedDayRange } from "../../../utils/schedule";
import {
  addScheduleRule,
  deleteScheduleRule,
  fetchScheduleRulesUpcoming,
} from "../../../utils/scheduleService";

type Rule = {
  id: string;
  type: "CLOSED";
  start_at: string;
  end_at: string;
  note?: string | null;
};

function fmtRange(startISO: string, endISO: string) {
  const s = new Date(startISO);
  const e = new Date(endISO);

  const day = s.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const st = s.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
  const et = e.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });

  return `${day} • ${st} – ${et}`;
}

export default function AdminScheduleScreen() {
  // Local state for fetched schedule rules and form draft values.
  const [rules, setRules] = useState<Rule[]>([]);
  const [loading, setLoading] = useState(false);

  const [draftStart, setDraftStart] = useState<Date>(() => new Date());
  const [draftEnd, setDraftEnd] = useState<Date>(() => {
    const d = new Date();
    d.setHours(d.getHours() + 1);
    return d;
  });

  const [note, setNote] = useState("");

  const [showStartDate, setShowStartDate] = useState(false);
  const [showStartTime, setShowStartTime] = useState(false);
  const [showEndDate, setShowEndDate] = useState(false);
  const [showEndTime, setShowEndTime] = useState(false);
  const [closeDay, setCloseDay] = useState(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });
  const [showCloseDay, setShowCloseDay] = useState(false);

  const invalid = useMemo(() => draftEnd <= draftStart, [draftStart, draftEnd]);

  // The API can return multiple rule types; this screen only renders CLOSED windows.
  const closedRules = useMemo(
    () => rules.filter((r) => r.type === "CLOSED"),
    [rules],
  );

  // Fetches upcoming schedule rules and keeps only CLOSED windows for this screen.
  async function load() {
    setLoading(true);
    try {
      const data = await fetchScheduleRulesUpcoming(200);
      setRules((data as any[]).filter((r) => r.type === "CLOSED") as Rule[]);
    } catch (e: any) {
      Alert.alert("Load failed", e?.message ?? String(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // Initial page load for current/near-future schedule constraints.
    load();
  }, []);

  async function onCloseEntireDay() {
    const { start, end } = closedDayRange(closeDay);
    try {
      await addScheduleRule({
        type: "CLOSED",
        start_at: start.toISOString(),
        end_at: end.toISOString(),
        note: note.trim() || "Not taking orders this day",
      });
      setNote("");
      await load();
      Alert.alert(
        "Day closed",
        "Customers cannot choose that day for pickup.",
      );
    } catch (e: any) {
      Alert.alert("Save failed", e?.message ?? String(e));
    }
  }

  async function onSaveClosed() {
    // Prevent writing invalid ranges to the backend.
    if (invalid) {
      Alert.alert("Fix times", "End time must be after start time.");
      return;
    }

    try {
      await addScheduleRule({
        type: "CLOSED",
        start_at: draftStart.toISOString(),
        end_at: draftEnd.toISOString(),
        note: note.trim() || undefined,
      });

      setNote("");
      await load();
      Alert.alert("Saved", "Closed time added.");
    } catch (e: any) {
      Alert.alert("Save failed", e?.message ?? String(e));
    }
  }

  async function onDelete(id: string) {
    // Confirm before deleting to prevent accidental reopening of blocked times.
    Alert.alert("Remove closed time?", "This will reopen that time window.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteScheduleRule(id);
            await load();
          } catch (e: any) {
            Alert.alert("Delete failed", e?.message ?? String(e));
          }
        },
      },
    ]);
  }

  // Utility used by modal controls to close any picker variant.
  function closeAllPickers() {
    setShowStartDate(false);
    setShowStartTime(false);
    setShowEndDate(false);
    setShowEndTime(false);
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      {/* Scroll container keeps form + closed-time list on one page. */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 24 }}
        showsVerticalScrollIndicator={true}
      >
        <View style={styles.screen}>
          {/* Form section: start date/time inputs for the next closed window. */}
          <Text style={styles.header}>Schedule</Text>
          <Text style={styles.helper}>
            Close a whole day so customers cannot pick it for pickup, or block a
            specific time window.
          </Text>
          <View style={styles.inputBtn}>
            <Text style={styles.inputLabel}>Close entire day</Text>
            <Pressable style={styles.halfBtn} onPress={() => setShowCloseDay(true)}>
              <Text style={styles.inputValue}>{closeDay.toLocaleDateString()}</Text>
            </Pressable>
            <Pressable style={styles.saveBtn} onPress={onCloseEntireDay}>
              <Text style={styles.saveBtnText}>Close this day</Text>
            </Pressable>
          </View>
          <Modal visible={showCloseDay} transparent animationType="fade">
            <Pressable
              style={styles.modalOverlay}
              onPress={() => setShowCloseDay(false)}
            >
              <Pressable
                style={styles.pickerCardModal}
                onPress={(e) => e.stopPropagation()}
              >
                <Text style={styles.pickerTitle}>Day to close</Text>
                <DateTimePicker
                  value={closeDay}
                  mode="date"
                  display={Platform.OS === "ios" ? "inline" : "default"}
                  themeVariant="light"
                  textColor={theme.brownDark}
                  onChange={(_, d) => {
                    if (!d) return;
                    const next = new Date(d);
                    next.setHours(0, 0, 0, 0);
                    setCloseDay(next);
                  }}
                />
                <Pressable
                  style={styles.doneBtn}
                  onPress={() => setShowCloseDay(false)}
                >
                  <Text style={styles.doneBtnText}>Done</Text>
                </Pressable>
              </Pressable>
            </Pressable>
          </Modal>
          <Text style={styles.supportNote}>
            Thank you for supporting my small business. Please let me know how you liked your order, and don’t forget to share and tag me.
          </Text>

          <View style={styles.inputBtn}>
            <Text style={styles.inputLabel}>Closed Start</Text>
            <View style={styles.row}>
              <Pressable
                style={styles.halfBtn}
                onPress={() => setShowStartDate(true)}
              >
                <Text style={styles.inputValue}>
                  {draftStart.toLocaleDateString()}
                </Text>
              </Pressable>
              <Pressable
                style={styles.halfBtn}
                onPress={() => setShowStartTime(true)}
              >
                <Text style={styles.inputValue}>
                  {draftStart.toLocaleTimeString(undefined, {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
        <Modal visible={showStartDate} transparent animationType="fade">
          <Pressable
            style={styles.modalOverlay}
            onPress={() => setShowStartDate(false)}
          >
            <Pressable style={styles.pickerCardModal} onPress={(e) => e.stopPropagation()}>
              <Text style={styles.pickerTitle}>Closed Start – Date</Text>
              <DateTimePicker
                value={draftStart}
                mode="date"
                display={Platform.OS === "ios" ? "inline" : "default"}
                themeVariant="light"
                textColor={theme.brownDark}
                onChange={(_, d) => {
                  if (d) {
                    const next = new Date(draftStart);
                    next.setFullYear(d.getFullYear(), d.getMonth(), d.getDate());
                    setDraftStart(next);
                  }
                }}
              />
              <Pressable
                style={styles.doneBtn}
                onPress={() => setShowStartDate(false)}
              >
                <Text style={styles.doneBtnText}>Done</Text>
              </Pressable>
            </Pressable>
          </Pressable>
        </Modal>
        <Modal visible={showStartTime} transparent animationType="fade">
          <Pressable
            style={styles.modalOverlay}
            onPress={() => setShowStartTime(false)}
          >
            <Pressable style={styles.pickerCard} onPress={(e) => e.stopPropagation()}>
              <Text style={styles.pickerTitle}>Closed Start – Time</Text>
              <Text style={styles.pickerHint}>Pick hour, minute, and AM/PM — then tap Done.</Text>
              <DateTimePicker
                value={draftStart}
                mode="time"
                display="spinner"
                themeVariant="light"
                textColor={theme.brownDark}
                onChange={(_, d) => {
                  if (d) {
                    const next = new Date(draftStart);
                    next.setHours(d.getHours(), d.getMinutes(), 0, 0);
                    setDraftStart(next);
                  }
                }}
              />
              <Pressable
                style={styles.doneBtn}
                onPress={() => setShowStartTime(false)}
              >
                <Text style={styles.doneBtnText}>Done</Text>
              </Pressable>
            </Pressable>
          </Pressable>
        </Modal>

        <View style={styles.screen}>
          {/* Form section: end date/time inputs for the same closed window. */}
          <View style={styles.inputBtn}>
            <Text style={styles.inputLabel}>Closed End</Text>
            <View style={styles.row}>
              <Pressable
                style={styles.halfBtn}
                onPress={() => setShowEndDate(true)}
                >
                <Text style={styles.inputValue}>
                  {draftEnd.toLocaleDateString()}
                </Text>
              </Pressable>
              <Pressable
                style={styles.halfBtn}
                onPress={() => setShowEndTime(true)}
                >
                <Text style={styles.inputValue}>
                  {draftEnd.toLocaleTimeString(undefined, {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
        <Modal
          visible={showEndDate}
          transparent
          animationType="fade"
          onRequestClose={() => setShowEndDate(false)}
        >
          <Pressable
            style={styles.modalOverlay}
            onPress={() => setShowEndDate(false)}
          >
            <Pressable
              style={styles.pickerCardModal}
              onPress={(e) => e.stopPropagation()}
            >
              <Text style={styles.pickerTitle}>Closed End – Date</Text>
              <DateTimePicker
                value={draftEnd}
                mode="date"
                display={Platform.OS === "ios" ? "inline" : "default"}
                themeVariant="light"
                textColor={theme.brownDark}
                onChange={(_, d) => {
                  if (d) {
                    const next = new Date(draftEnd);
                    next.setFullYear(d.getFullYear(), d.getMonth(), d.getDate());
                    setDraftEnd(next);
                  }
                }}
              />
              <Pressable
                style={styles.doneBtn}
                onPress={() => setShowEndDate(false)}
              >
                <Text style={styles.doneBtnText}>Done</Text>
              </Pressable>
            </Pressable>
          </Pressable>
        </Modal>
        <Modal visible={showEndTime} transparent animationType="fade">
          <Pressable
            style={styles.modalOverlay}
            onPress={() => setShowEndTime(false)}
            >
            <Pressable style={styles.pickerCard} onPress={(e) => e.stopPropagation()}>
              <Text style={styles.pickerTitle}>Closed End – Time</Text>
              <Text style={styles.pickerHint}>Pick hour, minute, and AM/PM — then tap Done.</Text>
              <DateTimePicker
                value={draftEnd}
                mode="time"
                display="spinner"
                themeVariant="light"
                textColor={theme.brownDark}
                onChange={(_, d) => {
                  if (d) {
                    const next = new Date(draftEnd);
                    next.setHours(d.getHours(), d.getMinutes(), 0, 0);
                    setDraftEnd(next);
                  }
                }}
              />

              {Platform.OS === "ios" ? (
                <Pressable style={styles.doneBtn} onPress={closeAllPickers}>
                  <Text style={styles.doneBtnText}>Done</Text>
                </Pressable>
              ) : null}
            </Pressable>
          </Pressable>
        </Modal>

        <View style={styles.screen}>
          {/* Form actions + existing CLOSED windows list for quick edits/removals. */}
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Note (optional)"
            placeholderTextColor={theme.textMuted}
            style={styles.textInput}
          />

          <Pressable
            style={[styles.saveBtn, invalid && { opacity: 0.5 }]}
            onPress={onSaveClosed}
            disabled={invalid}
          >
            <Text style={styles.saveBtnText}>Save Closed Time</Text>
          </Pressable>

          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Closed Times</Text>
            <Pressable onPress={load} disabled={loading}>
              <Text style={styles.linkText}>
                {loading ? "Loading…" : "Refresh"}
              </Text>
            </Pressable>
          </View>

          <FlatList
            data={closedRules}
            keyExtractor={(r) => r.id}
            scrollEnabled={false}
            contentContainerStyle={{ paddingBottom: 24 }}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <Text style={styles.rangeText}>
                  {fmtRange(item.start_at, item.end_at)}
                </Text>
                {!!item.note && <Text style={styles.noteText}>{item.note}</Text>}

                <Pressable
                  style={styles.removeBtn}
                  onPress={() => onDelete(item.id)}
                >
                  <Text style={styles.removeBtnText}>Remove</Text>
                </Pressable>
              </View>
            )}
            ListEmptyComponent={
              <Text style={styles.emptyText}>No closed times yet.</Text>
            }
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

/** ChipCookie-ish theme (beige/brown) */
const theme = {
  bg: "#F7F2E8",
  card: "#FFFFFF",
  border: "#E3D7C7",
  brown: "#5B3A29",
  brownDark: "#3E2418",
  text: "#1B1B1B",
  textMuted: "#7A6E63",
  danger: "#C0392B",
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.bg },
  screen: {
    flex: 1,
    backgroundColor: theme.bg,
    paddingHorizontal: 16,
    paddingTop: 10,
    gap: 10,
  },
  header: {
    fontSize: 26,
    fontWeight: "800",
    color: theme.brownDark,
  },
  helper: {
    color: theme.textMuted,
    fontWeight: "700",
    marginBottom: 4,
  },
  supportNote: {
    color: theme.textMuted,
    fontSize: 13,
    fontStyle: "italic",
    marginBottom: 8,
  },

  row: { flexDirection: "row", gap: 8 },
  halfBtn: { flex: 1, paddingVertical: 4 },
  inputBtn: {
    backgroundColor: theme.card,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: theme.border,
    padding: 14,
    gap: 6,
  },
  inputLabel: { fontSize: 12, color: theme.textMuted, fontWeight: "700" },
  inputValue: { fontSize: 15, color: theme.text, fontWeight: "800" },

  textInput: {
    backgroundColor: theme.card,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: theme.border,
    padding: 14,
    color: theme.text,
    fontWeight: "700",
  },

  saveBtn: {
    backgroundColor: theme.brownDark,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: "center",
  },
  saveBtnText: { color: "#fff", fontWeight: "900", fontSize: 16 },

  sectionHeaderRow: {
    marginTop: 6,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: { fontSize: 18, fontWeight: "900", color: theme.brownDark },
  linkText: { color: theme.brown, fontWeight: "900" },

  emptyText: { color: theme.textMuted, marginTop: 8 },

  card: {
    backgroundColor: theme.card,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: theme.border,
    padding: 12,
    marginTop: 10,
    gap: 6,
  },
  rangeText: { fontWeight: "900", color: theme.text },
  noteText: { color: theme.textMuted, fontWeight: "700" },

  removeBtn: {
    alignSelf: "flex-start",
    marginTop: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#F5B7B1",
    backgroundColor: "#FCE8E6",
  },
  removeBtnText: { fontWeight: "900", color: theme.danger },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  pickerCard: {
    backgroundColor: theme.card,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: theme.border,
    padding: 20,
    width: "100%",
    maxWidth: 420,
    alignItems: "center",
  },
  pickerCardModal: {
    backgroundColor: theme.card,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: theme.border,
    padding: 20,
    width: "100%",
    maxWidth: 420,
    alignItems: "center",
  },
  pickerTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: theme.brownDark,
    marginBottom: 8,
  },
  pickerHint: {
    fontSize: 13,
    color: theme.textMuted,
    marginBottom: 4,
  },
  doneBtn: {
    marginTop: 16,
    alignSelf: "stretch",
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: theme.brownDark,
    alignItems: "center",
  },
  doneBtnText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 16,
  },
});
