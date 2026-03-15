import { supabase } from "@/lib/supabase";
import {
  DEFAULT_SLOT_OPTIONS,
  slotKeyForDate,
  type SlotOptions,
} from "./schedule";

const MAX_ORDERS_PER_SLOT = 2;

export type Slot = {
  slot_start: string;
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
  start_at: string;
  end_at: string;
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

export async function fetchClosedRulesForDate(date: Date): Promise<ScheduleRule[]> {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(date);
  end.setHours(23, 59, 59, 999);
  const startISO = start.toISOString();
  const endISO = end.toISOString();

  const { data, error } = await supabase
    .from("schedule_rules")
    .select("*")
    .eq("type", "CLOSED")
    .lte("start_at", endISO)
    .gte("end_at", startISO)
    .order("start_at", { ascending: true });

  if (error) throw error;
  return (data ?? []) as ScheduleRule[];
}

function isInClosedWindow(
  at: Date,
  rules: ScheduleRule[],
): boolean {
  const t = at.getTime();
  for (const r of rules) {
    const start = new Date(r.start_at).getTime();
    const end = new Date(r.end_at).getTime();
    if (t >= start && t < end) return true;
  }
  return false;
}

/** Orders that occupy a slot (exclude cancelled/rejected). */
const SLOT_COUNT_STATUS_EXCLUDE = new Set(["cancelled", "rejected"]);

/** Fetch count of orders per time slot for a given day (slot key "HH:MM" -> count). */
export async function fetchOrderCountsForDay(
  date: Date,
): Promise<Record<string, number>> {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(date);
  end.setHours(23, 59, 59, 999);
  const startISO = start.toISOString();
  const endISO = end.toISOString();

  const { data, error } = await supabase
    .from("orders")
    .select("pickup_at, status")
    .gte("pickup_at", startISO)
    .lte("pickup_at", endISO);

  if (error) throw error;

  const counts: Record<string, number> = {};
  for (const row of data ?? []) {
    if (SLOT_COUNT_STATUS_EXCLUDE.has((row.status as string) ?? "")) continue;
    const at = row.pickup_at as string;
    if (!at) continue;
    const key = slotKeyForDate(new Date(at), DEFAULT_SLOT_OPTIONS.intervalMinutes);
    counts[key] = (counts[key] ?? 0) + 1;
  }
  return counts;
}

/** Return whether a slot still has capacity (fewer than MAX_ORDERS_PER_SLOT). */
export async function isSlotUnderCapacity(pickupAt: Date): Promise<boolean> {
  const counts = await fetchOrderCountsForDay(pickupAt);
  const key = slotKeyForDate(pickupAt, DEFAULT_SLOT_OPTIONS.intervalMinutes);
  return (counts[key] ?? 0) < MAX_ORDERS_PER_SLOT;
}

export async function isPickupTimeAvailable(
  pickupAt: Date,
  opts: SlotOptions = DEFAULT_SLOT_OPTIONS,
): Promise<boolean> {
  const now = new Date();
  if (pickupAt.getTime() <= now.getTime()) return false;
  const leadCutoff = new Date(
    now.getTime() + opts.leadMinutes * 60 * 1000,
  );
  if (pickupAt.getTime() < leadCutoff.getTime()) return false;
  const day = new Date(pickupAt);
  day.setHours(0, 0, 0, 0);
  const open = new Date(day);
  open.setHours(opts.openHour, opts.openMinute, 0, 0);
  const close = new Date(day);
  close.setHours(opts.closeHour, opts.closeMinute, 0, 0);
  if (pickupAt.getTime() < open.getTime() || pickupAt.getTime() >= close.getTime())
    return false;
  const closedRules = await fetchClosedRulesForDate(pickupAt);
  if (isInClosedWindow(pickupAt, closedRules)) return false;
  return isSlotUnderCapacity(pickupAt);
}
