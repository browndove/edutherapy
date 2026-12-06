"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export type ChatAction = {
  label: string;
  icon?: ReactNode;
  danger?: boolean;
  /** Server action run with the hidden fields below. */
  action: (fd: FormData) => void | Promise<void>;
  fields?: Record<string, string>;
};

/** The ⋯ button in a chat header, with a small menu of actions (e.g. Block). */
export function ChatActions({ actions, label = "Chat actions" }: { actions: ChatAction[]; label?: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent | TouchEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="chat-actions" ref={ref}>
      <button type="button" className="chat-more" aria-label={label} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden><circle cx="12" cy="5" r="1.9" fill="currentColor" /><circle cx="12" cy="12" r="1.9" fill="currentColor" /><circle cx="12" cy="19" r="1.9" fill="currentColor" /></svg>
      </button>
      {open && (
        <div className="chat-menu" role="menu">
          {actions.map((a) => (
            <form key={a.label} action={a.action} onSubmit={() => setOpen(false)}>
              {Object.entries(a.fields ?? {}).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
              <button type="submit" role="menuitem" className={`chat-menu-item${a.danger ? " danger" : ""}`}>
                {a.icon}
                {a.label}
              </button>
            </form>
          ))}
        </div>
      )}
    </div>
  );
}
