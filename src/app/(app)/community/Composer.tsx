"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { createThread } from "@/actions/community";
import { LockIcon } from "@/components/chat/Icons";
import { hashtag } from "./tw";

const SOFT_LIMIT = 280; // the ring fills at 280 characters; posts can be longer (up to 3,000)
const MAX = 3000;

/** "What's on your mind?" box at the top of the feed, like Twitter's composer. */
export function Composer({ topics, defaultTopic }: { topics: string[]; defaultTopic?: string }) {
  const [state, action, pending] = useActionState(createThread, undefined);
  const [text, setText] = useState("");
  const [topic, setTopic] = useState(defaultTopic ?? topics[0]);
  const [focused, setFocused] = useState(false);
  const box = useRef<HTMLTextAreaElement>(null);
  const form = useRef<HTMLFormElement>(null);

  // Clear after a successful post.
  useEffect(() => {
    if (state?.ok) {
      setText("");
      setFocused(false);
      form.current?.reset();
    }
  }, [state]);

  // Grow with the text.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 360)}px`;
  }, [text]);

  const len = text.trim().length;
  const ratio = Math.min(len / SOFT_LIMIT, 1);
  const over = len > SOFT_LIMIT;
  const R = 9;
  const C = 2 * Math.PI * R;

  return (
    <form ref={form} action={action} className="tw-compose">
      <span className="tw-av tw-av-me" aria-hidden><LockIcon size={18} /></span>
      <div className="tw-compose-main">
        <textarea
          ref={box}
          name="body"
          rows={focused || text ? 3 : 1}
          maxLength={MAX}
          placeholder="What's on your mind?"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onFocus={() => setFocused(true)}
          aria-label="Write a post"
        />
        {(focused || text) && (
          <p className="tw-compose-note">
            <LockIcon size={12} /> Posted anonymously. Don&apos;t include names or details that could identify anyone.
          </p>
        )}
        {state?.error && <p className="form-error" style={{ margin: "0.3rem 0 0" }}>{state.error}</p>}
        <div className="tw-compose-bar">
          <label className="tw-topic">
            <span className="sr-only">Topic</span>
            <select name="topic" value={topic} onChange={(e) => setTopic(e.target.value)}>
              {topics.map((t) => (
                <option key={t} value={t}>{hashtag(t)}</option>
              ))}
            </select>
          </label>
          <span className="tw-compose-right">
            {len > 0 && (
              <svg className={`tw-ring${over ? " over" : ""}`} width="24" height="24" viewBox="0 0 24 24" aria-label={`${len} characters`}>
                <circle cx="12" cy="12" r={R} className="track" />
                <circle cx="12" cy="12" r={R} className="fill" strokeDasharray={C} strokeDashoffset={C * (1 - ratio)} />
              </svg>
            )}
            {over && <span className="tw-count">{len.toLocaleString("en-GB")}</span>}
            <button type="submit" className="tw-post-btn" disabled={pending || len < 3}>
              {pending ? "Posting..." : "Post"}
            </button>
          </span>
        </div>
      </div>
    </form>
  );
}
