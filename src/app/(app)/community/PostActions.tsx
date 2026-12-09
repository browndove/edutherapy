"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { likePost, reportPost } from "@/actions/community";
import { ChatIcon, FlagIcon, HeartIcon, LinkIcon, ShareIcon } from "@/components/chat/Icons";

const fmt = (n: number) => (n === 0 ? "" : n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}K` : String(n));

/** Reply / like / share row under a post, like Twitter's action bar. Likes update instantly. */
export function PostActions({
  threadId,
  href,
  replies,
  likes,
  liked,
  canReport,
  big = false,
}: {
  threadId: string;
  href: string;
  replies: number;
  likes: number;
  liked: boolean;
  canReport: boolean;
  big?: boolean;
}) {
  const [state, setState] = useState({ liked, likes });
  const [optimistic, setOptimistic] = useOptimistic(state);
  const [, start] = useTransition();
  const [copied, setCopied] = useState(false);
  const [pop, setPop] = useState(false);

  function like() {
    const next = { liked: !optimistic.liked, likes: optimistic.likes + (optimistic.liked ? -1 : 1) };
    if (next.liked) {
      setPop(true);
      setTimeout(() => setPop(false), 450);
    }
    start(async () => {
      setOptimistic(next);
      const res = await likePost(threadId);
      if (res) setState({ liked: res.liked, likes: res.count });
    });
  }

  async function share() {
    const url = `${window.location.origin}${href}`;
    try {
      if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
        await navigator.share({ url, title: "EduTherapy community" });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {}
  }

  return (
    <div className={`tw-actions${big ? " tw-actions-big" : ""}`}>
      <Link href={`${href}#reply`} className="tw-act tw-act-reply" aria-label={`${replies} replies. Reply`}>
        <span className="tw-act-ico"><ChatIcon size={big ? 20 : 17} /></span>
        <span>{fmt(replies)}</span>
      </Link>
      <button
        type="button"
        className={`tw-act tw-act-like${optimistic.liked ? " on" : ""}${pop ? " pop" : ""}`}
        onClick={like}
        aria-pressed={optimistic.liked}
        aria-label={optimistic.liked ? "Unlike" : "Like"}
      >
        <span className="tw-act-ico"><HeartIcon size={big ? 20 : 17} /></span>
        <span>{fmt(optimistic.likes)}</span>
      </button>
      <button type="button" className="tw-act tw-act-share" onClick={() => void share()} aria-label="Copy link">
        <span className="tw-act-ico">{copied ? <LinkIcon size={big ? 20 : 17} /> : <ShareIcon size={big ? 20 : 17} />}</span>
        <span>{copied ? "Copied" : ""}</span>
      </button>
      {canReport && (
        <details className="tw-more">
          <summary className="tw-act" aria-label="Report">
            <span className="tw-act-ico"><FlagIcon size={big ? 18 : 15} /></span>
          </summary>
          <form action={reportPost} className="tw-more-pop">
            <input type="hidden" name="threadId" value={threadId} />
            <strong>Report this post</strong>
            <input type="text" name="reason" placeholder="What's wrong with it?" maxLength={300} />
            <button type="submit" className="hx-btn">Send report</button>
          </form>
        </details>
      )}
    </div>
  );
}
