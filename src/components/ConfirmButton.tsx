"use client";

import { useState, type ReactNode } from "react";
import { SubmitButton } from "@/components/SubmitButton";

/**
 * A button that asks before it acts: the first tap shows the question and a confirm button,
 * the second runs the server action. No browser pop-ups, and nothing happens on a stray tap.
 */
export function ConfirmButton({
  action,
  fields,
  label,
  question,
  confirmLabel,
  pendingText = "Working...",
  buttonClass = "btn btn-small btn-ghost",
  danger = true,
}: {
  action: (fd: FormData) => Promise<void>;
  fields: Record<string, string>;
  label: ReactNode;
  question: ReactNode;
  confirmLabel: string;
  pendingText?: string;
  buttonClass?: string;
  danger?: boolean;
}) {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <button type="button" className={buttonClass} onClick={() => setAsking(true)}>
        {label}
      </button>
    );
  }
  return (
    <form action={action} className={`confirm-inline${danger ? " is-danger" : ""}`} role="group">
      {Object.entries(fields).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <span>{question}</span>
      <SubmitButton className={`btn btn-small ${danger ? "btn-danger-solid" : ""}`} pendingText={pendingText}>{confirmLabel}</SubmitButton>
      <button type="button" className="btn btn-small btn-ghost" onClick={() => setAsking(false)} autoFocus>
        Keep
      </button>
    </form>
  );
}
