export type SlotOptions = {
  openHour: number;
  openMinute: number;
  closeHour: number;
  closeMinute: number;
  intervalMinutes: number;
  leadMinutes: number;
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
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

export function combineDateAndTime(dateOnly: Date, timeHHMM: string) {
  const [hh, mm] = timeHHMM.split(":").map((x) => Number(x));
  const d = new Date(dateOnly);
  d.setHours(hh, mm, 0, 0);
  return d;
}

/** Round a date down to the start of its slot (e.g. 30-min) and return "HH:MM". */
export function slotKeyForDate(
  date: Date,
  intervalMinutes: number = 30,
): string {
  const ms = date.getTime();
  const intervalMs = intervalMinutes * 60 * 1000;
  const slotStart = new Date(Math.floor(ms / intervalMs) * intervalMs);
  return formatTimeLabel(slotStart);
}

export function generateAvailableSlots(
  selectedDate: Date,
  now: Date = new Date(),
  opts: SlotOptions = DEFAULT_SLOT_OPTIONS,
): string[] {
  const open = new Date(selectedDate);
  open.setHours(opts.openHour, opts.openMinute, 0, 0);

  const close = new Date(selectedDate);
  close.setHours(opts.closeHour, opts.closeMinute, 0, 0);

  const leadCutoff = new Date(now.getTime() + opts.leadMinutes * 60 * 1000);

  const slots: string[] = [];
  for (
    let t = new Date(open);
    t < close;
    t = new Date(t.getTime() + opts.intervalMinutes * 60 * 1000)
  ) {
    if (t.getTime() < leadCutoff.getTime()) continue;
    slots.push(formatTimeLabel(t));
  }

  return slots;
}
