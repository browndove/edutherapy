"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { SendIcon } from "./Icons";
import { EmojiPicker } from "./EmojiPicker";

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
  const [hasText, setHasText] = useState(false);

  // Clear the box the moment Send is pressed (the message shows instantly in the chat),
  // then hand the captured text to the real action.
  function submit(fd: FormData) {
    if (!String(fd.get("body") ?? "").trim()) return;
    if (textRef.current) {
      textRef.current.value = "";
      autoGrow(textRef.current);
    }
    setHasText(false);
    return action(fd);
  }

  /** Put the emoji where the cursor is (or at the end), keep the cursor after it. */
  function insertEmoji(emoji: string) {
    const el = textRef.current;
    if (!el) return;
    const start = el.selectionStart ?? el.value.length;
    const end = el.selectionEnd ?? el.value.length;
    el.value = el.value.slice(0, start) + emoji + el.value.slice(end);
    const caret = start + emoji.length;
    // On touch screens, don't pop the keyboard open just because an emoji was picked.
    if (window.matchMedia("(pointer: fine)").matches) {
      el.focus();
      el.setSelectionRange(caret, caret);
    }
    autoGrow(el);
    setHasText(true);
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
      <form ref={formRef} action={submit} className="composer">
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
          onKeyDown={onKeyDown}
          onInput={(e) => {
            autoGrow(e.currentTarget);
            setHasText(!!e.currentTarget.value.trim());
          }}
          aria-label="Message"
        />
        <button type="submit" className="icon-btn primary" disabled={!hasText} aria-label="Send message">
          <SendIcon />
        </button>
      </form>
    </div>
  );
}
