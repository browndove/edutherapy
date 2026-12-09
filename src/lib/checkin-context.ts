import { prisma } from "@/lib/db";
import { TIME_ZONE } from "@/lib/format";
import { toDayKeyAccra } from "@/lib/chat-format";
import { moodByValue } from "@/lib/mood";
import type { CheckInContext } from "@/lib/checkin-ai";

const DAY = 86400000;

export function partOfDay(d: Date) {
  const h = Number(new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, hour: "2-digit", hour12: false }).format(d));
  return h < 12 ? "morning" : h < 17 ? "afternoon" : "evening";
}

/** Day, time and the last 5 days of moods (oldest first) for the AI check-in wording. */
export async function checkInContext(
  userId: string | null,
  { excludeToday = false }: { excludeToday?: boolean } = {},
): Promise<CheckInContext> {
  const now = new Date();
  const keys = Array.from({ length: 5 }, (_, i) => toDayKeyAccra(new Date(now.getTime() - (excludeToday ? 5 - i : 4 - i) * DAY)));
  const entries = userId
    ? await prisma.moodEntry.findMany({ where: { userId, day: { in: keys } }, select: { day: true, mood: true } })
    : [];
  const byDay = new Map(entries.map((e) => [e.day, e.mood]));
  return {
    weekday: new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, weekday: "long" }).format(now),
    partOfDay: partOfDay(now),
    recent: keys.map((k) => moodByValue(byDay.get(k))?.label ?? null),
  };
}
