"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { alertUser } from "@/lib/notify";
import { BellIcon, CloseIcon } from "@/components/chat/Icons";

type Due = { id: string; title: string; dueAt: string; by: string | null };

const FIRED_KEY = "et-reminders-fired";

function firedSet(): Set<string> {
  try {
    return new Set(JSON.parse(sessionStorage.getItem(FIRED_KEY) ?? "[]") as string[]);
  } catch {
    return new Set();
  }
}

function markFired(id: string) {
  try {
    const s = firedSet();
    s.add(id);
    sessionStorage.setItem(FIRED_KEY, JSON.stringify([...s].slice(-200)));
  } catch {}
}

/**
 * Rings when a reminder is due, while EduTherapy is open in a tab: a chime, a notification if the
 * tab is in the background, and a toast on screen. Reloads the list every 10 minutes and whenever
 * a reminder changes (live "reminder" events).
 */
export function ReminderAlarm() {
  const router = useRouter();
  const [toast, setToast] = useState<Due | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    let stopped = false;

    function ring(r: Due) {
      if (firedSet().has(r.id)) return;
      markFired(r.id);
      setToast(r);
      alertUser(
        { title: "Reminder", body: r.by ? `${r.title} (from ${r.by})` : r.title, href: "/reminders", tag: `reminder-${r.id}` },
        (href) => router.push(href),
      );
    }

    async function load() {
      try {
        const res = await fetch("/api/reminders", { cache: "no-store" });
        if (!res.ok || stopped) return;
        const list = (await res.json()) as Due[];
        timers.current.forEach(clearTimeout);
        timers.current = list.map((r) => setTimeout(() => ring(r), Math.max(0, Date.parse(r.dueAt) - Date.now())));
      } catch {}
    }

    void load();
    const every = setInterval(load, 10 * 60_000);
    const onLive = (e: Event) => {
      if ((e as CustomEvent<{ type?: string }>).detail?.type === "reminder") void load();
    };
    const onVisible = () => document.visibilityState === "visible" && void load();
    window.addEventListener("et:live", onLive);
    window.addEventListener("et:reminders", load);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      stopped = true;
      clearInterval(every);
      timers.current.forEach(clearTimeout);
      window.removeEventListener("et:live", onLive);
      window.removeEventListener("et:reminders", load);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [router]);

  if (!toast) return null;
  return (
    <div className="rm-toast" role="alert">
      <BellIcon size={20} />
      <div>
        <strong>{toast.title}</strong>
        <span>
          {toast.by ? `Reminder from ${toast.by}. ` : "Reminder. "}
          <Link href="/reminders" onClick={() => setToast(null)}>Open reminders</Link>
        </span>
      </div>
      <button type="button" onClick={() => setToast(null)} aria-label="Dismiss">
        <CloseIcon size={18} />
      </button>
    </div>
  );
}
