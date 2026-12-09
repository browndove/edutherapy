"use client";

import { useRef, useState, useTransition } from "react";
import { replyToThread } from "@/actions/community";
import { LockIcon, ShieldIcon } from "@/components/chat/Icons";

/** "Post your reply" box under a post, like Twitter's. */
export function ReplyBox({ threadId, replyingTo, label, staff }: { threadId: string; replyingTo: string; label: string; staff: boolean }) {
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const box = useRef<HTMLTextAreaElement>(null);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = text.trim();
    if (body.length < 2) return;
    const fd = new FormData();
    fd.set("threadId", threadId);
    fd.set("body", body);
    start(async () => {
      await replyToThread(fd);
      setText("");
      setOpen(false);
    });
  }

  return (
    <form id="reply" className={`tw-compose tw-reply-box${open || text ? " is-open" : ""}`} onSubmit={submit}>
      <span className={`tw-av ${staff ? "tw-av-staff" : "tw-av-me"}`} aria-hidden>
        {staff ? <ShieldIcon size={18} /> : <LockIcon size={18} />}
      </span>
      <div className="tw-compose-main">
        {(open || text) && <p className="tw-replying">Replying to <span>{replyingTo}</span></p>}
        <textarea
          ref={box}
          rows={open || text ? 3 : 1}
          maxLength={2000}
          placeholder={label}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onFocus={() => setOpen(true)}
          aria-label={label}
        />
        <div className="tw-compose-bar">
          <span className="tw-compose-note" style={{ margin: 0 }}>
            {staff ? null : <><LockIcon size={12} /> Anonymous</>}
          </span>
          <button type="submit" className="tw-post-btn" disabled={pending || text.trim().length < 2}>
            {pending ? "Replying..." : "Reply"}
          </button>
        </div>
      </div>
    </form>
  );
}
