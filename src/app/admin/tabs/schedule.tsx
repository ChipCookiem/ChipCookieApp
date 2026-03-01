import { supabase } from "@/src/lib/supabase";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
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
  const [rules, setRules] = useState<Rule[]>([]);
  const [loading, setLoading] = useState(false);

  // ✅ Draft values (change freely, only save when button pressed)
  const [draftStart, setDraftStart] = useState<Date>(() => new Date());
  const [draftEnd, setDraftEnd] = useState<Date>(() => {
    const d = new Date();
    d.setHours(d.getHours() + 1);
    return d;
  });

  const [note, setNote] = useState("");

  const [showStart, setShowStart] = useState(false);
  const [showEnd, setShowEnd] = useState(false);

  const invalid = useMemo(() => draftEnd <= draftStart, [draftStart, draftEnd]);

  const closedRules = useMemo(
    () => rules.filter((r) => r.type === "CLOSED"),
    [rules],
  );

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
    load();
  }, []);

  async function onSaveClosed() {
    const { data: sessionData } = await supabase.auth.getSession();
    console.log(
      "SESSION CHECK:",
      !!sessionData.session,
      sessionData.session?.user?.id,
    );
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

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.screen}>
        <Text style={styles.header}>Schedule</Text>
        <Text style={styles.helper}>
          Add CLOSED windows only. Everything else is open.
        </Text>

        <Pressable style={styles.inputBtn} onPress={() => setShowStart(true)}>
          <Text style={styles.inputLabel}>Closed Start</Text>
          <Text style={styles.inputValue}>{draftStart.toLocaleString()}</Text>
        </Pressable>

        <Pressable style={styles.inputBtn} onPress={() => setShowEnd(true)}>
          <Text style={styles.inputLabel}>Closed End</Text>
          <Text style={styles.inputValue}>{draftEnd.toLocaleString()}</Text>
        </Pressable>

        {/* ✅ Changing the picker ONLY updates draft; it does NOT save */}
        {showStart && (
          <DateTimePicker
            value={draftStart}
            mode="datetime"
            onChange={(_, d) => {
              if (d) setDraftStart(d);
              setShowStart(false);
            }}
          />
        )}

        {showEnd && (
          <DateTimePicker
            value={draftEnd}
            mode="datetime"
            onChange={(_, d) => {
              if (d) setDraftEnd(d);
              setShowEnd(false);
            }}
          />
        )}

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
});
