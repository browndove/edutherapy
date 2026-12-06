import { TIME_ZONE, fmtDate, fmtTime } from "./format";

export { fmtDate, fmtTime };

/** "YYYY-MM-DD" for a date in Accra time (used to group messages by day). */
export function toDayKeyAccra(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

/** "Good morning" / "Good afternoon" / "Good evening" in Accra time. */
export function greetingFor(d: Date): string {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, hour: "2-digit", hour12: false }).format(d),
  );
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function dayLabel(d: Date, now = new Date()): string {
  const key = toDayKeyAccra(d);
  if (key === toDayKeyAccra(now)) return "Today";
  if (key === toDayKeyAccra(new Date(now.getTime() - 86400000))) return "Yesterday";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(d);
}
