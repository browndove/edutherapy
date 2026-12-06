"use client";

import { useRef, type KeyboardEvent } from "react";
import { useFormStatus } from "react-dom";
import { SendIcon } from "./Icons";
import { EmojiPicker } from "./EmojiPicker";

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
  const textRef = useRef<HTMLTextAreaElement>(null);

  /** Put the emoji where the cursor is (or at the end), keep the cursor after it. */
  function insertEmoji(emoji: string) {
    const el = textRef.current;
    if (!el) return;
    const start = el.selectionStart ?? el.value.length;
    const end = el.selectionEnd ?? el.value.length;
    el.value = el.value.slice(0, start) + emoji + el.value.slice(end);
    const caret = start + emoji.length;
    el.focus();
    el.setSelectionRange(caret, caret);
    autoGrow(el);
  }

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
        <EmojiPicker onPick={insertEmoji} />
        <textarea
          ref={textRef}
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
