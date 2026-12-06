import { NextResponse } from "next/server";
import { api, ApiError } from "@/lib/api";

// Gives the browser a short-lived ticket for the API's live-updates WebSocket.
export async function POST() {
  try {
    const { ticket } = await api<{ ticket: string }>("/ws-ticket", { method: "POST" });
    return NextResponse.json({ ticket });
  } catch (e) {
    return NextResponse.json({ error: "unavailable" }, { status: e instanceof ApiError ? e.status : 503 });
  }
}
