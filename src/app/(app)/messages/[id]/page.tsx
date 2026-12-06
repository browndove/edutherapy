import Link from "next/link";
import { notFound } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import type { ConversationDetail } from "@/lib/api-types";
import { requireUser } from "@/lib/auth";
import { sendMessage } from "@/actions/messages";
import { SESSION_TYPE_LABEL, fmtDateTime } from "@/lib/format";
import { Avatar } from "@/components/chat/Avatar";
import { PresenceLine } from "@/components/chat/Presence";
import { BackIcon, CalendarIcon } from "@/components/chat/Icons";
import { ChatThread } from "@/components/chat/ChatThread";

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

  return (
    <>
      <header className="chat-head">
        <Link href="/messages" className="icon-btn chat-back" aria-label="Back to conversations">
          <BackIcon />
        </Link>
        <Avatar name={other.fullName} seed={other.id} size="md" />
        <div className="chat-head-info">
          <div className="chat-head-name">{other.fullName}</div>
          <PresenceLine userId={other.id} initial={convo.presence} fallback={subtitle} />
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

      <ChatThread
        myId={user.id}
        messages={convo.messages}
        firstUnreadId={firstUnreadId}
        unreadCount={unreadCount}
        emptyTitle="Start the conversation"
        emptyText={
          isStudent
            ? "Say hello and tell your counsellor a little about what you'd like help with. Only you and this counsellor can see these messages."
            : "No messages yet."
        }
        send={sendMessage}
        hidden={{ conversationId: convo.id }}
      />
    </>
  );
}
