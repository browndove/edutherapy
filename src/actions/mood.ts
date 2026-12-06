"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { toDayKeyAccra } from "@/lib/chat-format";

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
