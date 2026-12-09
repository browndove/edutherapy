"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { joinLeaderboard, leaveLeaderboard } from "@/actions/leaderboard";
import type { Leaderboard, LeaderboardEntry } from "@/lib/api-types";
import { Avatar } from "@/components/chat/Avatar";
import { AlertIcon, CloseIcon, CrownIcon, HelpIcon, LockIcon, PencilIcon, SparkleIcon } from "@/components/chat/Icons";

function EntryAvatar({ e, size }: { e: LeaderboardEntry; size: "md" | "lg" | "xl" }) {
  return <Avatar name={e.nickname} seed={e.photoId ?? e.avatarSeed} photo={Boolean(e.photoId)} size={size} />;
}

const pts = (n: number) => `${n.toLocaleString("en-GB")} pts`;

export function LeaderboardView({ board: initial, hasPhoto }: { board: Leaderboard; hasPhoto: boolean }) {
  const [board, setBoard] = useState(initial);
  const [sheet, setSheet] = useState<"join" | "help" | null>(null);
  const [nickname, setNickname] = useState(initial.me.nickname ?? "");
  const [showPhoto, setShowPhoto] = useState(initial.me.showPhoto);
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  useEffect(() => setBoard(initial), [initial]);

  const [first, second, third] = board.entries;
  const rest = board.entries.slice(3);
  const me = board.me;

  function openJoin() {
    setError("");
    setNickname(me.nickname ?? "");
    setShowPhoto(me.showPhoto);
    setSheet("join");
  }

  function save(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    start(async () => {
      const res = await joinLeaderboard(nickname.trim(), showPhoto);
      if (!res.ok) return setError(res.error);
      if (res.board) setBoard(res.board);
      setSheet(null);
    });
  }

  function leave() {
    start(async () => {
      const res = await leaveLeaderboard();
      if (!res.ok) return setError(res.error);
      setBoard((b) => ({
        ...b,
        joined: false,
        me: { ...b.me, nickname: null, rank: null, of: b.me.of - 1 },
        entries: b.entries.filter((x) => !x.isMe).map((x, i) => ({ ...x, rank: i + 1 })),
      }));
      setSheet(null);
    });
  }

  const podium = (e: LeaderboardEntry | undefined, place: 1 | 2 | 3) => (
    <div className={`lb-place lb-place-${place}`}>
      {e ? (
        <>
          <span className="lb-crown" aria-hidden>
            <CrownIcon size={place === 1 ? 26 : 20} />
          </span>
          <span className="lb-ring">
            <EntryAvatar e={e} size={place === 1 ? "xl" : "lg"} />
          </span>
          <strong className="lb-name">{e.isMe ? "You" : e.nickname}</strong>
          <span className="lb-pts">{pts(e.points)}</span>
        </>
      ) : (
        <span className="lb-empty-seat">Open spot</span>
      )}
      <div className="lb-block">{place}</div>
    </div>
  );

  return (
    <div className="lb">
      <header className="rm-head">
        <h1>Leaderboard</h1>
        <button type="button" className="rm-round" onClick={() => setSheet("help")} aria-label="How points work">
          <HelpIcon size={20} />
        </button>
      </header>

      <section className="lb-intro">
        <h2>{board.monthName} Challenge</h2>
        <p>Build healthy habits, earn points and climb the board. Points reset each month.</p>
      </section>

      <div className="lb-podium" aria-label="Top three">
        {podium(second, 2)}
        {podium(first, 1)}
        {podium(third, 3)}
      </div>

      <section className="lb-standing glass-card">
        <div>
          <span className="lb-standing-label">Your standing</span>
          <strong className="lb-standing-rank">
            {me.rank ? `#${me.rank} of ${me.of}` : "Not on the board"}
          </strong>
          <span className="lb-standing-sub">{pts(me.points)} this month</span>
        </div>
        <div className="lb-chips">
          <span className="lb-chip"><strong>{me.today}</strong>Today</span>
          <span className="lb-chip"><strong>{me.week}</strong>Week</span>
        </div>
        {board.joined ? (
          <button type="button" className="lb-standing-edit" onClick={openJoin} aria-label="Leaderboard settings">
            <PencilIcon size={15} /> {me.nickname}
          </button>
        ) : (
          <div className="lb-join-row">
            <p>
              <LockIcon size={14} /> You&apos;re not shown to anyone yet. Join under a nickname to compete.
            </p>
            <button type="button" className="btn btn-small" onClick={openJoin}>
              Join the challenge
            </button>
          </div>
        )}
      </section>

      {board.entries.length === 0 ? (
        <div className="rm-empty">
          <SparkleIcon size={26} />
          <p>Nobody has joined this month yet. Be the first!</p>
        </div>
      ) : (
        rest.length > 0 && (
          <ol className="lb-list glass-card" start={4}>
            {rest.map((e) => (
              <li key={e.avatarSeed} className={e.isMe ? "is-me" : ""}>
                <EntryAvatar e={e} size="md" />
                <span className="lb-rank">#{e.rank}</span>
                <span className="lb-row-name">{e.isMe ? "You" : e.nickname}</span>
                <span className="lb-row-pts">{pts(e.points)}</span>
              </li>
            ))}
          </ol>
        )
      )}

      {sheet && (
        <div className="rm-sheet-backdrop" onClick={() => !busy && setSheet(null)}>
          {sheet === "help" ? (
            <div className="rm-sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="How points work">
              <div className="rm-sheet-head">
                <h2>How points work</h2>
                <button type="button" className="rm-round" onClick={() => setSheet(null)} aria-label="Close">
                  <CloseIcon size={18} />
                </button>
              </div>
              <ul className="lb-rules">
                {board.rules.map((r) => (
                  <li key={r.label}>
                    <span>{r.label}</span>
                    <strong>+{r.points}</strong>
                    <small>{r.dailyCap === 1 ? "once a day" : `up to ${r.dailyCap} a day`}</small>
                  </li>
                ))}
              </ul>
              <p className="small muted" style={{ margin: 0 }}>
                Counselling sessions, messages and chats with Ama never earn points and are never shown here. Only
                students who join appear, under the nickname they choose.
              </p>
            </div>
          ) : (
            <form className="rm-sheet" onSubmit={save} onClick={(e) => e.stopPropagation()} aria-label="Join the leaderboard">
              <div className="rm-sheet-head">
                <h2>{board.joined ? "Your leaderboard profile" : "Join the challenge"}</h2>
                <button type="button" className="rm-round" onClick={() => setSheet(null)} aria-label="Close">
                  <CloseIcon size={18} />
                </button>
              </div>
              <label className="rm-field">
                <span>Nickname</span>
                <input
                  type="text"
                  value={nickname}
                  maxLength={20}
                  placeholder="e.g. Calm Panda"
                  onChange={(e) => setNickname(e.target.value)}
                  autoFocus
                />
                <small className="muted">Others see this instead of your name. Don&apos;t use your real name.</small>
              </label>
              <button
                type="button"
                role="switch"
                aria-checked={showPhoto}
                className="lb-photo-toggle"
                onClick={() => setShowPhoto((v) => !v)}
              >
                <span>
                  <strong>Show my profile photo</strong>
                  <small>
                    {hasPhoto ? (
                      "Turn off to stay anonymous: your nickname's initial shows instead."
                    ) : (
                      <>
                        You haven&apos;t added a photo yet. <Link href="/account">Add one</Link>
                      </>
                    )}
                  </small>
                </span>
                <span className={`rm-switch${showPhoto ? " on" : ""}`} aria-hidden>
                  <span />
                </span>
              </button>
              {error && (
                <p className="rm-error" role="alert">
                  <AlertIcon size={16} /> {error}
                </p>
              )}
              <div className="rm-sheet-actions">
                {board.joined && (
                  <button type="button" className="btn btn-danger" onClick={leave} disabled={busy} style={{ marginRight: "auto" }}>
                    Leave
                  </button>
                )}
                <button type="submit" className="btn" disabled={busy || nickname.trim().length < 3}>
                  {busy ? "Saving..." : board.joined ? "Save" : "Join"}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
