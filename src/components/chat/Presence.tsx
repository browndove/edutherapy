"use client";

import { useEffect, useState } from "react";
import { TIME_ZONE } from "@/lib/format";

type Presence = { online: boolean; lastSeenAt: string | null };

function lastSeen(iso: string): string {
  const d = new Date(iso);
  const key = (x: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(x);
  const time = new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, hour: "2-digit", minute: "2-digit" }).format(d);
  const now = new Date();
  if (key(d) === key(now)) return `last seen today at ${time}`;
  if (key(d) === key(new Date(now.getTime() - 86400000))) return `last seen yesterday at ${time}`;
  return `last seen ${new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, day: "numeric", month: "short" }).format(d)}`;
}

/**
 * The line under a name in a chat header: "online", "last seen ...", or the fallback text.
 * Starts from the server's answer, then follows live presence events.
 */
export function PresenceLine({ userId, initial, fallback }: { userId: string; initial: Presence; fallback: string }) {
  const [p, setP] = useState<Presence>(initial);

  useEffect(() => setP(initial), [initial.online, initial.lastSeenAt]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    function onLive(e: Event) {
      const ev = (e as CustomEvent).detail;
      if (ev?.type === "presence" && ev.userId === userId) setP({ online: !!ev.online, lastSeenAt: ev.lastSeenAt ?? null });
    }
    window.addEventListener("et:live", onLive);
    return () => window.removeEventListener("et:live", onLive);
  }, [userId]);

  if (p.online) {
    return (
      <div className="chat-head-sub presence-online">
        <span className="presence-dot" aria-hidden /> online
      </div>
    );
  }
  return <div className="chat-head-sub">{p.lastSeenAt ? lastSeen(p.lastSeenAt) : fallback}</div>;
}
