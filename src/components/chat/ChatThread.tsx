"use client";

import { useEffect, useOptimistic, useRef, type ReactNode } from "react";
import { dayLabel, fmtTime, toDayKeyAccra } from "@/lib/chat-format";
import { CheckCheckIcon, CheckIcon, ClockIcon } from "@/components/chat/Icons";
import { Composer } from "@/components/chat/Composer";
import type { ApiMessage } from "@/lib/api-types";

type ThreadMessage = ApiMessage & { pending?: boolean };

/**
 * A one-to-one chat: WhatsApp-style bubbles, day labels, unread marker and the message box.
 * Sent messages appear instantly (with a clock) and are replaced by the saved message once
 * the server answers. Used by counsellor and student chats.
 */
export function ChatThread({
  myId,
  messages,
  firstUnreadId,
  unreadCount,
  emptyTitle,
  emptyText,
  send,
  hidden,
  disabledNotice,
}: {
  myId: string;
  messages: ApiMessage[];
  firstUnreadId: string | null;
  unreadCount: number;
  emptyTitle: string;
  emptyText: string;
  /** Server action that saves a message (FormData with "body" plus the hidden fields). */
  send: (fd: FormData) => Promise<void>;
  hidden: Record<string, string>;
  /** Shown instead of the message box when sending isn't allowed (e.g. blocked). */
  disabledNotice?: ReactNode;
}) {
  const [shown, addPending] = useOptimistic<ThreadMessage[], ThreadMessage>(messages, (state, m) => [...state, m]);
  const scrollRef = useRef<HTMLDivElement>(null);

  async function sendNow(fd: FormData) {
    const body = String(fd.get("body") ?? "").trim();
    if (!body) return;
    addPending({
      id: `pending-${Date.now()}`,
      conversationId: "",
      senderId: myId,
      body,
      createdAt: new Date().toISOString(),
      readAt: null,
      pending: true,
    });
    await send(fd);
  }

  // Keep the newest message in view when messages are added.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [shown.length]);

  let lastDay = "";
  let lastSender = "";

  return (
    <>
      <div className="chat-scroll" id="chat-scroll" ref={scrollRef}>
        {shown.length === 0 && (
          <div className="chat-hello chat-hello-inline">
            <h2>{emptyTitle}</h2>
            <p>{emptyText}</p>
          </div>
        )}

        {shown.map((m) => {
          const created = new Date(m.createdAt);
          const mine = m.senderId === myId;
          const day = toDayKeyAccra(created);
          const newDay = day !== lastDay;
          const startsRun = newDay || m.senderId !== lastSender;
          lastDay = day;
          lastSender = m.senderId;
          return (
            <div key={m.id}>
              {newDay && (
                <div className="day-divider">
                  <span>{dayLabel(created)}</span>
                </div>
              )}
              {m.id === firstUnreadId && (
                <div className="unread-divider">
                  <span>
                    {unreadCount} unread message{unreadCount === 1 ? "" : "s"}
                  </span>
                </div>
              )}
              {startsRun && !newDay && <div className="msg-gap" />}
              <div className={`msg-row${mine ? " mine" : ""}`}>
                {/* One-to-one chat: no avatars or names beside bubbles; the first bubble in a run gets a tail */}
                <div className={`bubble ${mine ? "bubble-me" : "bubble-them"}${startsRun ? " has-tail" : ""}${m.pending ? " is-pending" : ""}`}>
                  <span className="bubble-text">{m.body}</span>
                  <span className="bubble-foot">
                    {fmtTime(created)}
                    {mine &&
                      (m.pending ? (
                        <span className="ticks" title="Sending"><ClockIcon size={12} /></span>
                      ) : (
                        <span className={m.readAt ? "ticks-read" : "ticks"} title={m.readAt ? "Read" : "Sent"}>
                          {m.readAt ? <CheckCheckIcon /> : <CheckIcon />}
                        </span>
                      ))}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {disabledNotice ?? <Composer action={sendNow} hidden={hidden} />}
    </>
  );
}
