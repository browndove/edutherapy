// Server-side client for the EduTherapy API (FastAPI, github.com/browndove/edutherapy-api). Use only in server components,
// server actions and route handlers: it forwards the user's login cookie to the API.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE } from "./token";

export const API_URL = (process.env.API_URL ?? "http://127.0.0.1:8000").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

type ApiInit = Omit<RequestInit, "body"> & { json?: unknown };

/**
 * Call the API as the logged-in user. Returns parsed JSON (undefined for 204).
 * A 401 sends the user to the login page; other errors throw ApiError with the API's message.
 */
export async function api<T>(path: string, init: ApiInit = {}): Promise<T> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (init.json !== undefined) headers.set("Content-Type", "application/json");

  const res = await fetch(`${API_URL}/api/v1${path}`, {
    ...init,
    headers,
    body: init.json !== undefined ? JSON.stringify(init.json) : undefined,
    cache: "no-store",
  });

  if (res.status === 401) redirect("/login");
  if (!res.ok) {
    let message = `The service returned an error (${res.status}).`;
    try {
      const body = await res.json();
      if (typeof body?.detail === "string") message = body.detail;
    } catch {}
    throw new ApiError(res.status, message);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

/** Unread messages for the logged-in user, from the API. 0 if the API can't be reached, so badges never break a page. */
export async function unreadMessageCount(): Promise<number> {
  try {
    return (await api<{ count: number }>("/messages/unread-count")).count;
  } catch {
    return 0;
  }
}
