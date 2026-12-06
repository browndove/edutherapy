"use client";

import { useActionState, type ReactNode } from "react";
import { bookAppointment } from "@/actions/booking";
import { SubmitButton } from "@/components/SubmitButton";
import { EmptyState } from "@/components/Illustrations";
import { AlertIcon, CalendarCheckIcon, LockIcon, MapPinIcon, PhoneIcon, VideoIcon } from "@/components/chat/Icons";

const TYPE_ICON: Record<string, ReactNode> = {
  IN_PERSON: <MapPinIcon size={18} />,
  VIDEO: <VideoIcon size={18} />,
  PHONE: <PhoneIcon size={18} />,
};

export function BookingForm({
  counsellorId,
  slots,
  types,
}: {
  counsellorId: string;
  slots: { value: string; label: string }[];
  types: { value: string; label: string }[];
}) {
  const [state, action] = useActionState(bookAppointment, undefined);

  return (
    <form action={action} className="stack">
      <input type="hidden" name="counsellorId" value={counsellorId} />

      <section className="card">
        <h2><span className="step-num">2</span>Choose a time</h2>
        {slots.length === 0 ? (
          <EmptyState art="calendar" title="No free times on this day" text="Please pick another day above." />
        ) : (
          <div className="slot-grid">
            {slots.map((s) => (
              <label key={s.value} className="slot">
                <input type="radio" name="slot" value={s.value} required />
                <span>{s.label}</span>
              </label>
            ))}
          </div>
        )}
      </section>

      <section className="card">
        <h2><span className="step-num">3</span>Session details</h2>
        <div className="field">
          <span className="small" style={{ fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>How would you like to meet?</span>
          <div className="type-grid">
            {types.map((t, i) => (
              <label key={t.value} className="type-option">
                <input type="radio" name="sessionType" value={t.value} defaultChecked={i === 0} required />
                <span>
                  <span className="icon-circle" style={{ width: 34, height: 34 }}>{TYPE_ICON[t.value]}</span>
                  {t.label}
                </span>
              </label>
            ))}
          </div>
        </div>
        <div className="field">
          <label htmlFor="reason">What would you like to talk about? (optional)</label>
          <textarea id="reason" name="reason" maxLength={500} placeholder="A sentence or two is enough." />
          <p className="small muted" style={{ display: "flex", gap: "0.4rem", alignItems: "center", marginTop: "0.4rem" }}>
            <LockIcon size={14} /> Only your counsellor will see this.
          </p>
        </div>
        {state?.error && <p className="form-error"><AlertIcon /> {state.error}</p>}
        <SubmitButton pendingText="Booking...">
          <CalendarCheckIcon size={18} /> Confirm booking
        </SubmitButton>
      </section>
    </form>
  );
}
