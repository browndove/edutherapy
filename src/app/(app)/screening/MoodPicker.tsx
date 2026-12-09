"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { checkIn } from "@/actions/mood";
import { MOODS } from "@/lib/mood";
import { MoodFace } from "@/components/MoodFace";
import { CrisisNotice } from "@/components/CrisisNotice";

/** "How are you feeling today?" row of drawn faces. Saves one mood per day for logged-in users. */
export function MoodPicker({ initial, loggedIn }: { initial: number | null; loggedIn: boolean }) {
  const [selected, setSelected] = useState<number | null>(initial);
  const [saved, setSaved] = useState(Boolean(initial));
  const [note, setNote] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const latest = useRef(0);
  const mood = MOODS.find((m) => m.value === selected);

  function choose(value: number) {
    setSelected(value);
    setSaved(false);
    setNote(null);
    const request = ++latest.current;
    start(async () => {
      const res = await checkIn(value);
      if (request !== latest.current) return; // a newer tap is in flight
      setSaved(res.saved);
      setNote(res.note);
    });
  }

  return (
    <>
      <div className="mood-row" role="radiogroup" aria-label="How are you feeling today?">
        {MOODS.map((m) => (
          <button
            key={m.value}
            type="button"
            role="radio"
            aria-checked={selected === m.value}
            className={`mood-btn${selected === m.value ? " selected" : ""}`}
            onClick={() => choose(m.value)}
          >
            <span className="mood-label">{m.label}</span>
            <span className="mood-face">
              <MoodFace level={m.value} />
            </span>
          </button>
        ))}
      </div>
      <p className="checkin-note" aria-live="polite">
        {!mood
          ? "Tap the face that's closest to how you feel right now."
          : pending
            ? "Ama is thinking about what you shared..."
            : (note ?? mood.note)}
        {mood && loggedIn && !pending && saved && " Saved to your check-ins."}
        {mood && !loggedIn && (
          <>
            {" "}
            <Link href="/signup" style={{ color: "#fff", textDecoration: "underline" }}>Create an account</Link> to keep track of your check-ins.
          </>
        )}
      </p>
      {selected === 1 && (
        <div style={{ maxWidth: 640, margin: "1rem auto 0", color: "var(--ink)" }}>
          <CrisisNotice showBooking={loggedIn} />
        </div>
      )}
    </>
  );
}
