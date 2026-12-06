"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { api } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { str } from "@/lib/forms";

// Messaging lives in the EduTherapy API (edutherapy-api: app/api/v1/endpoints/messages.py).
// These actions only forward the form to the API and move the user to the right page.

async function open(payload: { counsellorId?: string; studentId?: string }, fallback: string) {
  let id: string | null = null;
  try {
    id = (await api<{ id: string }>("/conversations", { method: "POST", json: payload })).id;
  } catch {
    id = null; // not allowed or not found: same behaviour as before, back to the list
  }
  redirect(id ? `/messages/${id}` : fallback);
}

export async function startConversation(fd: FormData) {
  await requireUser(["STUDENT"]);
  await open({ counsellorId: str(fd, "counsellorId") }, "/counsellors");
}

/** Counsellors can message a student they have (or had) a session with. */
export async function startConversationWithStudent(fd: FormData) {
  await requireUser(["COUNSELLOR"]);
  await open({ studentId: str(fd, "studentId") }, "/messages");
}

export async function sendMessage(fd: FormData) {
  await requireUser(["STUDENT", "COUNSELLOR"]);
  const conversationId = str(fd, "conversationId");
  const body = str(fd, "body");
  if (!body.trim()) return;
  try {
    await api(`/conversations/${encodeURIComponent(conversationId)}/messages`, { method: "POST", json: { body } });
  } catch {
    return; // e.g. sending too fast; the message box keeps the text
  }
  revalidatePath(`/messages/${conversationId}`);
  revalidatePath("/messages");
}
