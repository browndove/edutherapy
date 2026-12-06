"use client";

import { useEffect } from "react";

/** Keeps a chat scrolled to the newest message when the message count changes. */
export function ScrollToBottom({ targetId, watch }: { targetId: string; watch: number | string }) {
  useEffect(() => {
    const el = document.getElementById(targetId);
    if (el) el.scrollTop = el.scrollHeight;
  }, [targetId, watch]);
  return null;
}
