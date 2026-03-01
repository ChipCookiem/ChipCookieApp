// src/utils/scheduleService.ts
import { supabase } from "../lib/supabase";

export type Slot = {
  slot_start: string; // ISO timestamptz returned by RPC
};

export type ScheduleRule = {
  id: string;
  type: "OPEN" | "CLOSED";
  start_at: string;
  end_at: string;
  note: string | null;
  created_at?: string;
};

export function formatTimeLabel(iso: string) {
  const d = new Date(iso);
  const hh = d.getHours().toString().padStart(2, "0");
  const mm = d.getMinutes().toString().padStart(2, "0");
  return `${hh}:${mm}`;
}

function startOfDayISO(date: Date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

export async function fetchAvailableSlotsForDay(date: Date): Promise<Slot[]> {
  const { data, error } = await supabase.rpc("get_available_slots_for_day", {
    day_start: startOfDayISO(date),
  });

  if (error) throw error;
  return (data ?? []) as Slot[];
}

export async function addScheduleRule(params: {
  type: "OPEN" | "CLOSED";
  start_at: string; // ISO
  end_at: string; // ISO
  note?: string;
}) {
  const payload = {
    type: params.type,
    start_at: params.start_at,
    end_at: params.end_at,
    note: params.note ?? null,
  };

  const { data, error } = await supabase
    .from("schedule_rules")
    .insert(payload)
    .select("*")
    .single();

  if (error) throw error;
  return data as ScheduleRule;
}

export async function deleteScheduleRule(id: string) {
  const { error } = await supabase.from("schedule_rules").delete().eq("id", id);
  if (error) throw error;
}

export async function fetchScheduleRulesUpcoming(limit = 50) {
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from("schedule_rules")
    .select("*")
    .gte("end_at", now)
    .order("start_at", { ascending: true })
    .limit(limit);

  if (error) throw error;
  return (data ?? []) as ScheduleRule[];
}
