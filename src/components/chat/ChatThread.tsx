import type { ReactNode } from "react";
import { dayLabel, fmtTime, toDayKeyAccra } from "@/lib/chat-format";
import { CheckCheckIcon, CheckIcon } from "@/components/chat/Icons";
import { EmptyState } from "@/components/Illustrations";
import { ScrollToBottom } from "@/components/chat/ScrollToBottom";
import type { ApiMessage } from "@/lib/api-types";

/**
 * The message area of a one-to-one chat (WhatsApp-style bubbles, day labels, unread marker),
 * followed by whatever goes at the bottom (usually the Composer). Used by counsellor and student chats.
 */
export function ChatThread({
  myId,
  messages: raw,
  firstUnreadId,
  unreadCount,
  emptyTitle,
  emptyText,
  footer,
}: {
  myId: string;
  messages: ApiMessage[];
  firstUnreadId: string | null;
  unreadCount: number;
  emptyTitle: string;
  emptyText: string;
  footer: ReactNode;
}) {
  const messages = raw.map((m) => ({ ...m, createdAt: new Date(m.createdAt) }));
  let lastDay = "";
  let lastSender = "";

  return (
    <>
      <div className="chat-scroll" id="chat-scroll">
        {messages.length === 0 && <EmptyState art="chat" title={emptyTitle} text={emptyText} />}

        {messages.map((m) => {
          const mine = m.senderId === myId;
          const day = toDayKeyAccra(m.createdAt);
          const newDay = day !== lastDay;
          const startsRun = newDay || m.senderId !== lastSender;
          lastDay = day;
          lastSender = m.senderId;
          return (
            <div key={m.id}>
              {newDay && (
                <div className="day-divider">
                  <span>{dayLabel(m.createdAt)}</span>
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
                <div className={`bubble ${mine ? "bubble-me" : "bubble-them"}${startsRun ? " has-tail" : ""}`}>
                  <span className="bubble-text">{m.body}</span>
                  <span className="bubble-foot">
                    {fmtTime(m.createdAt)}
                    {mine && (
                      <span className={m.readAt ? "ticks-read" : "ticks"} title={m.readAt ? "Read" : "Sent"}>
                        {m.readAt ? <CheckCheckIcon /> : <CheckIcon />}
                      </span>
                    )}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {footer}
      <ScrollToBottom targetId="chat-scroll" watch={messages.length} />
    </>
  );
}
