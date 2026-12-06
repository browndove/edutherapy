"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { str } from "@/lib/forms";

// Student-to-student chats live in the EduTherapy API (edutherapy-api: app/api/v1/endpoints/peer.py).

export type RequestState = { ok?: string; error?: string } | undefined;

export type StudentMatch = {
  id: string;
  fullName: string;
  state: "none" | "requested" | "incoming" | "chatting";
  chatId: string | null;
};

/** Find students by name (2+ characters). Names only; blocked people never appear. */
export async function searchStudents(q: string): Promise<{ results: StudentMatch[]; error?: string }> {
  await requireUser(["STUDENT"]);
  const query = q.trim();
  if (query.length < 2) return { results: [] };
  try {
    return { results: await api<StudentMatch[]>(`/peer/students?q=${encodeURIComponent(query.slice(0, 80))}`) };
  } catch (e) {
    return { results: [], error: e instanceof ApiError ? e.message : "Search isn't available right now." };
  }
}

/** Send a chat request to a student picked from the name search. */
export async function requestStudent(userId: string, note: string): Promise<RequestState> {
  await requireUser(["STUDENT"]);
  try {
    const res = await api<{ message: string }>("/peer/requests", { method: "POST", json: { userId, note } });
    return { ok: res.message };
  } catch (e) {
    return { error: e instanceof ApiError ? e.message : "Something went wrong. Please try again." };
  }
}

/** Ask another student to chat. The API always gives the same answer, whether or not they have an account. */
export async function sendChatRequest(_prev: RequestState, fd: FormData): Promise<RequestState> {
  await requireUser(["STUDENT"]);
  const identifier = str(fd, "identifier");
  if (identifier.length < 3) return { error: "Enter their university email or student ID." };
  try {
    const res = await api<{ message: string }>("/peer/requests", {
      method: "POST",
      json: { identifier, note: str(fd, "note") },
    });
    return { ok: res.message };
  } catch (e) {
    return { error: e instanceof ApiError ? e.message : "Something went wrong. Please try again." };
  }
}

export async function acceptChatRequest(fd: FormData) {
  await requireUser(["STUDENT"]);
  const id = str(fd, "requestId");
  let chatId: string | null = null;
  try {
    chatId = (await api<{ id: string }>(`/peer/requests/${encodeURIComponent(id)}/accept`, { method: "POST" })).id;
  } catch {
    chatId = null;
  }
  revalidatePath("/messages", "layout");
  redirect(chatId ? `/messages/peer/${chatId}` : "/messages/requests");
}

export async function declineChatRequest(fd: FormData) {
  await requireUser(["STUDENT"]);
  try {
    await api(`/peer/requests/${encodeURIComponent(str(fd, "requestId"))}/decline`, { method: "POST" });
  } catch {}
  revalidatePath("/messages", "layout");
}

export async function blockStudent(fd: FormData) {
  await requireUser(["STUDENT"]);
  try {
    await api(`/peer/blocks/${encodeURIComponent(str(fd, "userId"))}`, { method: "POST" });
  } catch {}
  revalidatePath("/messages", "layout");
}

export async function unblockStudent(fd: FormData) {
  await requireUser(["STUDENT"]);
  try {
    await api(`/peer/blocks/${encodeURIComponent(str(fd, "userId"))}`, { method: "DELETE" });
  } catch {}
  revalidatePath("/messages", "layout");
}

export async function sendPeerMessage(fd: FormData) {
  await requireUser(["STUDENT"]);
  const chatId = str(fd, "chatId");
  const body = str(fd, "body");
  if (!body.trim()) return;
  try {
    await api(`/peer/chats/${encodeURIComponent(chatId)}/messages`, { method: "POST", json: { body } });
  } catch {
    return;
  }
  revalidatePath(`/messages/peer/${chatId}`);
  revalidatePath("/messages");
}
