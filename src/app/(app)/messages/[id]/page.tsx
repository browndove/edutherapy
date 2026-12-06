import Link from "next/link";
import { notFound } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import type { ConversationDetail } from "@/lib/api-types";
import { requireUser } from "@/lib/auth";
import { sendMessage } from "@/actions/messages";
import { SESSION_TYPE_LABEL, fmtDateTime } from "@/lib/format";
import { dayLabel, fmtTime, toDayKeyAccra } from "@/lib/chat-format";
import { Avatar } from "@/components/chat/Avatar";
import { Composer } from "@/components/chat/Composer";
import { BackIcon, CalendarIcon, CheckCheckIcon, CheckIcon } from "@/components/chat/Icons";
import { ScrollToBottom } from "@/components/chat/ScrollToBottom";
import { EmptyState } from "@/components/Illustrations";

export default async function ConversationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(["STUDENT", "COUNSELLOR"]);

  let convo: ConversationDetail;
  try {
    convo = await api<ConversationDetail>(`/conversations/${encodeURIComponent(id)}`);
  } catch (e) {
    if (e instanceof ApiError && (e.status === 404 || e.status === 403)) notFound();
    throw e;
  }

  const isStudent = user.role === "STUDENT";
  const other = convo.other;
  const subtitle = other.subtitle;

  // The unread divider comes from the API; then mark the other person's messages as read.
  const firstUnreadId = convo.firstUnreadId;
  const unreadCount = convo.unreadCount;
  if (unreadCount > 0) {
    await api(`/conversations/${encodeURIComponent(id)}/read`, { method: "POST" });
  }

  const nextSession = convo.nextSession
    ? { ...convo.nextSession, startsAt: new Date(convo.nextSession.startsAt) }
    : null;
  const messages = convo.messages.map((m) => ({ ...m, createdAt: new Date(m.createdAt) }));

  let lastDay = "";
  let lastSender = "";

  return (
    <>
      <header className="chat-head">
        <Link href="/messages" className="icon-btn chat-back" aria-label="Back to conversations">
          <BackIcon />
        </Link>
        <Avatar name={other.fullName} seed={other.id} size="md" />
        <div className="chat-head-info">
          <div className="chat-head-name">{other.fullName}</div>
          <div className="chat-head-sub">{subtitle}</div>
        </div>
        <div className="chat-head-actions">
          {isStudent ? (
            <Link href={`/book/${convo.counsellorId}`} className="btn btn-small" aria-label="Book a session">
              <CalendarIcon size={16} /> <span className="hide-sm">Book a session</span>
            </Link>
          ) : (
            <Link href="/appointments" className="icon-btn" title="Appointments" aria-label="Appointments">
              <CalendarIcon />
            </Link>
          )}
        </div>
      </header>

      {nextSession && (
        <div className="chat-pinned">
          <div className="chat-pinned-inner">
            <span className="icon-circle"><CalendarIcon size={16} /></span>
            <div>
            <div className="chat-pinned-label">Next session</div>
            <div>
              {fmtDateTime(nextSession.startsAt)} · {SESSION_TYPE_LABEL[nextSession.sessionType]}
              {nextSession.meetingLink && (
                <>
                  {" · "}
                  <a href={nextSession.meetingLink} target="_blank" rel="noreferrer">
                    {nextSession.meetingLink}
                  </a>
                </>
              )}
            </div>
            </div>
          </div>
        </div>
      )}

      <div className="chat-scroll" id="chat-scroll">
        {messages.length === 0 && (
          <EmptyState
            art="chat"
            title="Start the conversation"
            text={
              isStudent
                ? "Say hello and tell your counsellor a little about what you'd like help with. Only you and this counsellor can see these messages."
                : "No messages yet."
            }
          />
        )}

        {messages.map((m) => {
          const mine = m.senderId === user.id;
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

      <Composer action={sendMessage} hidden={{ conversationId: convo.id }} />
      <ScrollToBottom targetId="chat-scroll" watch={messages.length} />
    </>
  );
}
