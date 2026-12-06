"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { addTimeOff, removeTimeOff } from "@/actions/counsellor";
import type { TimeOffState } from "@/lib/types";
import { SubmitButton } from "@/components/SubmitButton";
import { AlertIcon, CalendarIcon, CheckIcon, CloseIcon } from "@/components/chat/Icons";

/** Days the counsellor is away. Students can't book those days; sessions already booked are flagged. */
export function TimeOffPanel({ days, today }: { days: { id: string; day: string; label: string; note: string }[]; today: string }) {
  const [state, action, pending] = useActionState<TimeOffState, FormData>(addTimeOff, {});
  const [day, setDay] = useState("");
  const [note, setNote] = useState("");

  // Clear the form once the day has been added.
  useEffect(() => {
    if (state.ok) {
      setDay("");
      setNote("");
    }
  }, [state]);

  return (
    <section className="tile time-off">
      <h2 className="tile-title"><span className="icon-circle sand"><CalendarIcon size={18} /></span> Time off</h2>
      <p className="small muted" style={{ margin: 0 }}>Block a day for leave, illness or training. Students won&apos;t be able to book you that day.</p>
      <form action={action} className="time-off-form">
        <div className="field">
          <label htmlFor="to-day">Day</label>
          <input id="to-day" name="day" type="date" min={today} value={day} onChange={(e) => setDay(e.target.value)} required />
        </div>
        <div className="field grow">
          <label htmlFor="to-note">Note (only you see this)</label>
          <input id="to-note" name="note" type="text" maxLength={120} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Training" />
        </div>
        <button type="submit" className="btn" disabled={pending || !day} aria-busy={pending}>{pending ? "Adding..." : "Add day off"}</button>
      </form>
      {state.error && <p className="field-error"><AlertIcon size={14} /> {state.error}</p>}
      {state.ok && !state.clashes && <p className="form-ok" role="status"><CheckIcon size={16} /> Day off added.</p>}
      {state.ok && Boolean(state.clashes) && (
        <p className="notice-inline" role="status">
          <AlertIcon size={15} />
          <span>
            Day off added, but you already have <strong>{state.clashes} session{state.clashes === 1 ? "" : "s"}</strong> booked that day.{" "}
            <Link href={`/appointments?day=${state.day}`}>Open that day</Link> to cancel or message the students.
          </span>
        </p>
      )}

      {days.length === 0 ? (
        <p className="small muted" style={{ margin: 0 }}>No days off coming up.</p>
      ) : (
        <ul className="time-off-list">
          {days.map((d) => (
            <li key={d.id}>
              <span>
                <strong>{d.label}</strong>
                {d.note && <small>{d.note}</small>}
              </span>
              <form action={removeTimeOff}>
                <input type="hidden" name="id" value={d.id} />
                <SubmitButton className="btn btn-small btn-ghost btn-icon" pendingText="...">
                  <CloseIcon size={15} />
                  <span className="sr-only">Remove {d.label}</span>
                </SubmitButton>
              </form>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
