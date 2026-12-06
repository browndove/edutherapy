"use client";

import { useRef, type KeyboardEvent } from "react";
import { useFormStatus } from "react-dom";
import { SendIcon } from "./Icons";

function SendButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="icon-btn primary" disabled={pending} aria-label="Send message">
      <SendIcon />
    </button>
  );
}

/** Message box for server-action forms. Enter sends, Shift+Enter adds a new line. */
export function Composer({
  action,
  hidden,
  placeholder = "Type a message",
}: {
  action: (fd: FormData) => void | Promise<void>;
  hidden: Record<string, string>;
  placeholder?: string;
}) {
  const formRef = useRef<HTMLFormElement>(null);

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (e.currentTarget.value.trim()) formRef.current?.requestSubmit();
    }
  }

  function autoGrow(el: HTMLTextAreaElement) {
    el.style.height = "40px";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }

  return (
    <div className="composer-wrap">
      <form ref={formRef} action={action} className="composer">
        {Object.entries(hidden).map(([k, v]) => (
          <input key={k} type="hidden" name={k} value={v} />
        ))}
        <textarea
          name="body"
          placeholder={placeholder}
          rows={1}
          maxLength={2000}
          required
          onKeyDown={onKeyDown}
          onInput={(e) => autoGrow(e.currentTarget)}
          aria-label="Message"
        />
        <SendButton />
      </form>
    </div>
  );
}
