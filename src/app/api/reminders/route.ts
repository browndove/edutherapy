import { NextResponse } from "next/server";
import { api } from "@/lib/api";
import type { Reminder } from "@/lib/api-types";
import { getCurrentUser } from "@/lib/auth";

/** Open reminders due in the next 24 hours, for the in-browser alarm (src/components/ReminderAlarm.tsx). */
export async function GET() {
  const user = await getCurrentUser();
  if (!user || (user.role !== "STUDENT" && user.role !== "COUNSELLOR")) return NextResponse.json([]);
  try {
    const all = await api<Reminder[]>("/reminders");
    const now = Date.now();
    const soon = all
      .filter((r) => r.mine && !r.done)
      .filter((r) => {
        const t = Date.parse(r.dueAt);
        return t > now - 60_000 && t < now + 86_400_000;
      })
      .map((r) => ({ id: r.id, title: r.title, dueAt: r.dueAt, by: r.shared ? r.createdBy.fullName : null }));
    return NextResponse.json(soon, { headers: { "cache-control": "no-store" } });
  } catch {
    return NextResponse.json([]);
  }
}
