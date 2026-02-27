// src/utils/schedule.ts

export type SlotOptions = {
  openHour: number; // 0-23
  openMinute: number; // 0-59
  closeHour: number; // 0-23
  closeMinute: number; // 0-59
  intervalMinutes: number; // e.g. 15, 30
  leadMinutes: number; // e.g. 60 (must be at least 1 hour from now)
};

export const DEFAULT_SLOT_OPTIONS: SlotOptions = {
  openHour: 10,
  openMinute: 0,
  closeHour: 18,
  closeMinute: 0,
  intervalMinutes: 30,
  leadMinutes: 60,
};

function pad2(n: number) {
  return n.toString().padStart(2, "0");
}

export function formatTimeLabel(date: Date) {
  // Simple "HH:MM" 24-hour label (safe + predictable)
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

export function combineDateAndTime(dateOnly: Date, timeHHMM: string) {
  const [hh, mm] = timeHHMM.split(":").map((x) => Number(x));
  const d = new Date(dateOnly);
  d.setHours(hh, mm, 0, 0);
  return d;
}

export function generateAvailableSlots(
  selectedDate: Date,
  now: Date = new Date(),
  opts: SlotOptions = DEFAULT_SLOT_OPTIONS,
): string[] {
  // Build opening/closing Date objects for the selected date
  const open = new Date(selectedDate);
  open.setHours(opts.openHour, opts.openMinute, 0, 0);

  const close = new Date(selectedDate);
  close.setHours(opts.closeHour, opts.closeMinute, 0, 0);

  // Lead time cutoff
  const leadCutoff = new Date(now.getTime() + opts.leadMinutes * 60 * 1000);

  const slots: string[] = [];
  for (
    let t = new Date(open);
    t < close;
    t = new Date(t.getTime() + opts.intervalMinutes * 60 * 1000)
  ) {
    // Must be in the future AND after lead time cutoff (if same day)
    if (t.getTime() < leadCutoff.getTime()) continue;
    slots.push(formatTimeLabel(t));
  }

  return slots;
}
