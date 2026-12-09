"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { toDayKeyAccra } from "@/lib/chat-format";
import { checkInContext } from "@/lib/checkin-context";
import { aiCheckInReply } from "@/lib/checkin-ai";
import { moodByValue } from "@/lib/mood";

/** Save (or update) today's mood for the logged-in user. Guests' moods are not stored. */
export async function saveMood(mood: number): Promise<{ saved: boolean }> {
  if (!Number.isInteger(mood) || mood < 1 || mood > 5) return { saved: false };
  const user = await getCurrentUser();
  if (!user) return { saved: false };

  const day = toDayKeyAccra(new Date());
  await prisma.moodEntry.upsert({
    where: { userId_day: { userId: user.id, day } },
    update: { mood },
    create: { userId: user.id, day, mood },
  });
  revalidatePath("/screening");
  revalidatePath("/dashboard");
  return { saved: true };
}

/**
 * Daily check-in: saves the mood (students only) and returns a personal reply written by
 * the AI, using the time of day and the student's recent moods. Falls back to the fixed note.
 */
export async function checkIn(mood: number): Promise<{ saved: boolean; note: string; ai: boolean }> {
  const fallback = moodByValue(mood)?.note ?? "";
  if (!Number.isInteger(mood) || mood < 1 || mood > 5) return { saved: false, note: fallback, ai: false };
  const user = await getCurrentUser();
  if (!user) return { saved: false, note: fallback, ai: false };

  const isStudent = user.role === "STUDENT";
  const [ctx, result] = await Promise.all([
    checkInContext(isStudent ? user.id : null, { excludeToday: true }),
    isStudent ? saveMood(mood) : Promise.resolve({ saved: false }),
  ]);
  const reply = await aiCheckInReply(ctx, mood);
  return { saved: result.saved, note: reply ?? fallback, ai: Boolean(reply) };
}
