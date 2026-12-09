"use server";

import { revalidatePath } from "next/cache";
import { api, ApiError } from "@/lib/api";
import { requireUser } from "@/lib/auth";

export type PhotoResult = { ok: true } | { ok: false; error: string };

/** Save a profile photo. `dataUrl` is a small JPEG made in the browser (see PhotoEditor). */
export async function setProfilePhoto(dataUrl: string): Promise<PhotoResult> {
  await requireUser();
  const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!m) return { ok: false, error: "Choose a JPEG, PNG or WebP image." };
  try {
    await api<void>("/me/photo", { method: "PUT", json: { contentType: m[1], data: m[2] } });
  } catch (e) {
    return { ok: false, error: e instanceof ApiError ? e.message : "Couldn't save your photo. Please try again." };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function removeProfilePhoto(): Promise<PhotoResult> {
  await requireUser();
  try {
    await api<void>("/me/photo", { method: "DELETE" });
  } catch (e) {
    return { ok: false, error: e instanceof ApiError ? e.message : "Couldn't remove your photo. Please try again." };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}
