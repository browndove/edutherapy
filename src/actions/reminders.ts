"use server";

import { revalidatePath } from "next/cache";
import { api, ApiError } from "@/lib/api";
import type { Reminder } from "@/lib/api-types";
import { requireUser } from "@/lib/auth";

// Reminders live in the EduTherapy API (edutherapy-api: app/api/v1/endpoints/reminders.py).

export type ReminderResult = { ok: true; reminder?: Reminder } | { ok: false; error: string };

function failed(e: unknown): ReminderResult {
  return { ok: false, error: e instanceof ApiError ? e.message : "Something went wrong. Please try again." };
}

export type NewReminder = { title: string; note: string; dueAt: string; studentId?: string };

/** dueAt is an ISO time made in the browser, so it carries the user's own time zone. */
export async function createReminder(input: NewReminder): Promise<ReminderResult> {
  await requireUser(["STUDENT", "COUNSELLOR"]);
  const title = input.title.trim();
  if (!title) return { ok: false, error: "Give the reminder a title." };
  if (Number.isNaN(Date.parse(input.dueAt))) return { ok: false, error: "Choose a date and time." };
  try {
    const reminder = await api<Reminder>("/reminders", {
      method: "POST",
      json: { title, note: input.note.trim(), dueAt: input.dueAt, studentId: input.studentId || undefined },
    });
    revalidatePath("/reminders");
    return { ok: true, reminder };
  } catch (e) {
    return failed(e);
  }
}

export async function updateReminder(
  id: string,
  changes: { done?: boolean; title?: string; note?: string; dueAt?: string },
): Promise<ReminderResult> {
  await requireUser(["STUDENT", "COUNSELLOR"]);
  try {
    const reminder = await api<Reminder>(`/reminders/${encodeURIComponent(id)}`, { method: "PATCH", json: changes });
    revalidatePath("/reminders");
    return { ok: true, reminder };
  } catch (e) {
    return failed(e);
  }
}

export async function deleteReminder(id: string): Promise<ReminderResult> {
  await requireUser(["STUDENT", "COUNSELLOR"]);
  try {
    await api<void>(`/reminders/${encodeURIComponent(id)}`, { method: "DELETE" });
    revalidatePath("/reminders");
    return { ok: true };
  } catch (e) {
    return failed(e);
  }
}
