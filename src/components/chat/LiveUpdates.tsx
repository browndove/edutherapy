"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { alertUser, unlockAudio, type Alert } from "@/lib/notify";

const WS_URL = (process.env.NEXT_PUBLIC_API_WS_URL ?? "ws://localhost:8000").replace(/\/$/, "");

type LiveEvent = {
  type: string;
  conversationId?: string;
  chatId?: string;
  senderName?: string;
  from?: string;
  accepted?: boolean;
  action?: string;
  title?: string;
  message?: { senderId: string };
};

/** What to tell the user about an event, or null if it isn't worth an alert. */
function alertFor(event: LiveEvent, userId: string): Alert | null {
  if (event.type === "message" && event.message && event.message.senderId !== userId) {
    const href = event.conversationId ? `/messages/${event.conversationId}` : `/messages/peer/${event.chatId}`;
    return { title: event.senderName ?? "New message", body: "Sent you a new message", href, tag: href };
  }
  if (event.type === "request" && event.from && event.from !== userId) {
    return event.accepted
      ? {
          title: event.senderName ?? "Chat request accepted",
          body: "Accepted your chat request",
          href: `/messages/peer/${event.chatId}`,
          tag: `accepted-${event.chatId}`,
        }
      : {
          title: event.senderName ?? "New chat request",
          body: "Would like to chat with you",
          href: "/messages/requests",
          tag: "requests",
        };
  }
  if (event.type === "reminder" && event.action === "created" && event.from && event.from !== userId && event.title) {
    return {
      title: event.senderName ?? "New reminder",
      body: `Added a reminder for you: ${event.title}`,
      href: "/reminders",
      tag: "reminders",
    };
  }
  return null;
}

/**
 * Live updates for the whole app. Opens the API's WebSocket, refreshes the page when a message
 * arrives or is read, and plays a chime / shows a notification for new messages and chat
 * requests. If the socket can't connect, it falls back to refreshing every 20 seconds.
 */
export function LiveUpdates({ userId }: { userId: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const pathRef = useRef(pathname);
  pathRef.current = pathname;

  // Sound is only allowed after the user has tapped or typed on the page once.
  useEffect(() => {
    const unlock = () => unlockAudio();
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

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
          const event = JSON.parse(e.data) as LiveEvent;
          // Let other parts of the page react (e.g. the online dot) without reloading anything.
          window.dispatchEvent(new CustomEvent("et:live", { detail: event }));
          const alert = alertFor(event, userId);
          // No alert for the chat that's already open and on screen.
          const watching = alert && pathRef.current === alert.href && document.visibilityState === "visible";
          if (alert && !watching) alertUser(alert, (href) => router.push(href));
          if (["message", "read", "request", "reminder"].includes(event.type)) router.refresh();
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
  }, [router, userId]);

  return null;
}
