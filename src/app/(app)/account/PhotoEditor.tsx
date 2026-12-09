"use client";

import { useRef, useState, useTransition } from "react";
import { removeProfilePhoto, setProfilePhoto } from "@/actions/profile";
import { Avatar } from "@/components/chat/Avatar";

const SIZE = 320; // px, square

/** Crops the picture to a centred square and shrinks it to 320 px JPEG (usually 20-40 KB). */
async function toSquareJpeg(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no canvas");
  ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, SIZE, SIZE);
  bitmap.close();
  for (const q of [0.85, 0.7, 0.55]) {
    const url = canvas.toDataURL("image/jpeg", q);
    if (url.length < 380_000) return url; // stays under the API's 300 KB limit
  }
  throw new Error("too big");
}

export function PhotoEditor({ name, userId, version }: { name: string; userId: string; version: string | null }) {
  const input = useRef<HTMLInputElement>(null);
  const [v, setV] = useState(version);
  const [hasPhoto, setHasPhoto] = useState(Boolean(version));
  const [error, setError] = useState("");
  const [busy, start] = useTransition();

  function onFile(file: File | undefined) {
    if (!file) return;
    setError("");
    if (!file.type.startsWith("image/")) return setError("Choose an image file.");
    start(async () => {
      let dataUrl: string;
      try {
        dataUrl = await toSquareJpeg(file);
      } catch {
        return setError("Couldn't read that image. Try a JPEG or PNG photo.");
      }
      const res = await setProfilePhoto(dataUrl);
      if (!res.ok) return setError(res.error);
      setV(String(Date.now()));
      setHasPhoto(true);
    });
  }

  function remove() {
    setError("");
    start(async () => {
      const res = await removeProfilePhoto();
      if (!res.ok) return setError(res.error);
      setV(String(Date.now()));
      setHasPhoto(false);
    });
  }

  return (
    <div className="photo-edit">
      <Avatar name={name} seed={userId} size="lg" v={v} photo={hasPhoto} />
      <div>
        <div className="photo-edit-actions">
          <button type="button" className="btn btn-small" onClick={() => input.current?.click()} disabled={busy}>
            {busy ? "Saving..." : hasPhoto ? "Change photo" : "Add a photo"}
          </button>
          {hasPhoto && (
            <button type="button" className="btn btn-small btn-ghost" onClick={remove} disabled={busy}>
              Remove
            </button>
          )}
        </div>
        <p className="small muted">
          {error ? <span style={{ color: "var(--danger)" }}>{error}</span> : "Shown to counsellors and students you chat with."}
        </p>
        <input
          ref={input}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            onFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>
    </div>
  );
}
