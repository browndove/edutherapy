import { prisma } from "./db";

/** Record an action in the activity log. Never throws. */
export async function logActivity(userId: string | null, action: string, details?: string) {
  try {
    await prisma.activityLog.create({ data: { userId, action, details } });
  } catch (err) {
    console.error("Activity log failed", err);
  }
}
