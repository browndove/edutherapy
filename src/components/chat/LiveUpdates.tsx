"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const WS_URL = (process.env.NEXT_PUBLIC_API_WS_URL ?? "ws://localhost:8000").replace(/\/$/, "");

/**
 * Keeps message pages current. Opens the API's WebSocket and refreshes the page when a message
 * arrives or is read. If the socket can't connect, it falls back to refreshing every 20 seconds.
 */
export function LiveUpdates() {
  const router = useRouter();

  useEffect(() => {
    let ws: WebSocket | null = null;
    let stopped = false;
    let retry = 0;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    let pingTimer: ReturnType<typeof setInterval> | undefined;
    const fallback = setInterval(() => {
      if (ws?.readyState !== WebSocket.OPEN) router.refresh();
    }, 20000);

    async function connect() {
      if (stopped) return;
      try {
        const res = await fetch("/api/ws-ticket", { method: "POST" });
        if (!res.ok) throw new Error("no ticket");
        const { ticket } = await res.json();
        ws = new WebSocket(`${WS_URL}/api/v1/ws?ticket=${encodeURIComponent(ticket)}`);
      } catch {
        scheduleRetry();
        return;
      }
      ws.onopen = () => {
        retry = 0;
        router.refresh(); // catch up on anything missed while disconnected
        pingTimer = setInterval(() => ws?.readyState === WebSocket.OPEN && ws.send("ping"), 25000);
      };
      ws.onmessage = (e) => {
        try {
          const event = JSON.parse(e.data);
          // Let other parts of the page react (e.g. the online dot) without reloading anything.
          window.dispatchEvent(new CustomEvent("et:live", { detail: event }));
          if (event.type === "message" || event.type === "read" || event.type === "request") router.refresh();
        } catch {}
      };
      ws.onclose = () => {
        clearInterval(pingTimer);
        scheduleRetry();
      };
    }

    function scheduleRetry() {
      if (stopped) return;
      retry = Math.min(retry + 1, 6);
      retryTimer = setTimeout(connect, Math.min(1000 * 2 ** retry, 30000));
    }

    connect();
    return () => {
      stopped = true;
      clearInterval(fallback);
      clearInterval(pingTimer);
      clearTimeout(retryTimer);
      ws?.close();
    };
  }, [router]);

  return null;
}
