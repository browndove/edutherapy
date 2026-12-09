"use server";

import { revalidatePath } from "next/cache";
import { api, ApiError } from "@/lib/api";
import type { Leaderboard } from "@/lib/api-types";
import { requireUser } from "@/lib/auth";

export type BoardResult = { ok: true; board?: Leaderboard } | { ok: false; error: string };

const failed = (e: unknown): BoardResult => ({
  ok: false,
  error: e instanceof ApiError ? e.message : "Something went wrong. Please try again.",
});

/** Join the leaderboard, or change your nickname / photo setting. */
export async function joinLeaderboard(nickname: string, showPhoto: boolean): Promise<BoardResult> {
  await requireUser(["STUDENT"]);
  try {
    const board = await api<Leaderboard>("/leaderboard/me", { method: "PUT", json: { nickname, showPhoto } });
    revalidatePath("/leaderboard");
    return { ok: true, board };
  } catch (e) {
    return failed(e);
  }
}

export async function leaveLeaderboard(): Promise<BoardResult> {
  await requireUser(["STUDENT"]);
  try {
    await api<void>("/leaderboard/me", { method: "DELETE" });
    revalidatePath("/leaderboard");
    return { ok: true };
  } catch (e) {
    return failed(e);
  }
}
