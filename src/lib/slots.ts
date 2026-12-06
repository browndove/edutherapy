// Appointment slot rules. Ghana (Africa/Accra) is UTC+0 with no daylight saving,
// so dates and times are handled in UTC throughout.

export const SLOT_MINUTES = 60;
export const MAX_DAYS_AHEAD = 14;
export const CANCEL_NOTICE_HOURS = 24;
export const MIN_NOTICE_MINUTES = 60;

const DAY_MS = 24 * 60 * 60 * 1000;

export function toDateKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function startOfDayUTC(d: Date): Date {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

/** Today plus the next MAX_DAYS_AHEAD days, as "YYYY-MM-DD" keys. */
export function bookableDates(now = new Date()): string[] {
  const base = startOfDayUTC(now).getTime();
  const out: string[] = [];
  for (let i = 0; i <= MAX_DAYS_AHEAD; i++) out.push(toDateKey(new Date(base + i * DAY_MS)));
  return out;
}

export function weekdayOf(dateKey: string): number {
  return new Date(`${dateKey}T00:00:00Z`).getUTCDay();
}

export function isValidHM(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

function toMinutes(hm: string): number {
  const [h, m] = hm.split(":").map(Number);
  return h * 60 + m;
}

/**
 * Free one-hour slots for a counsellor on a date, given their working window
 * and the start times that are already taken.
 */
export function generateSlots(
  dateKey: string,
  window: { startTime: string; endTime: string } | null | undefined,
  taken: Date[],
  now = new Date(),
): Date[] {
  if (!window || !isValidHM(window.startTime) || !isValidHM(window.endTime)) return [];
  if (!bookableDates(now).includes(dateKey)) return [];

  const dayStart = new Date(`${dateKey}T00:00:00Z`).getTime();
  const start = toMinutes(window.startTime);
  const end = toMinutes(window.endTime);
  const takenSet = new Set(taken.map((t) => t.getTime()));
  const earliest = now.getTime() + MIN_NOTICE_MINUTES * 60 * 1000;

  const slots: Date[] = [];
  for (let m = start; m + SLOT_MINUTES <= end; m += SLOT_MINUTES) {
    const t = dayStart + m * 60 * 1000;
    if (t < earliest || takenSet.has(t)) continue;
    slots.push(new Date(t));
  }
  return slots;
}

export function dayRange(dateKey: string): { gte: Date; lt: Date } {
  const gte = new Date(`${dateKey}T00:00:00Z`);
  return { gte, lt: new Date(gte.getTime() + DAY_MS) };
}
