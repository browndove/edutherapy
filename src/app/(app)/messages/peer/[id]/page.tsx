import Link from "next/link";
import { notFound } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import type { PeerChatDetail } from "@/lib/api-types";
import { requireUser } from "@/lib/auth";
import { blockStudent, sendPeerMessage, unblockStudent } from "@/actions/peer";
import { Avatar } from "@/components/chat/Avatar";
import { ChatThread } from "@/components/chat/ChatThread";
import { ChatActions } from "@/components/chat/ChatActions";
import { PresenceLine } from "@/components/chat/Presence";
import { BackIcon, LockIcon } from "@/components/chat/Icons";

export default async function PeerChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(["STUDENT"]);

  let chat: PeerChatDetail;
  try {
    chat = await api<PeerChatDetail>(`/peer/chats/${encodeURIComponent(id)}`);
  } catch (e) {
    if (e instanceof ApiError && (e.status === 404 || e.status === 403)) notFound();
    throw e;
  }
  if (chat.unreadCount > 0 && chat.canMessage) {
    await api(`/peer/chats/${encodeURIComponent(id)}/read`, { method: "POST" });
  }

  const other = chat.other;
  return (
    <>
      <header className="chat-head">
        <Link href="/messages" className="icon-btn chat-back" aria-label="Back to conversations"><BackIcon /></Link>
        <Avatar name={other.fullName} seed={other.id} size="md" />
        <div className="chat-head-info">
          <div className="chat-head-name">{other.fullName}</div>
          <PresenceLine userId={other.id} initial={chat.presence} fallback="Student" />
        </div>
        <div className="chat-head-actions">
          <ChatActions
            actions={[
              chat.blockedByMe
                ? { label: `Unblock ${other.fullName}`, icon: <LockIcon size={16} />, action: unblockStudent, fields: { userId: other.id } }
                : { label: `Block ${other.fullName}`, icon: <LockIcon size={16} />, action: blockStudent, fields: { userId: other.id }, danger: true },
            ]}
          />
        </div>
      </header>

      <ChatThread
        myId={user.id}
        messages={chat.messages}
        firstUnreadId={chat.firstUnreadId}
        unreadCount={chat.unreadCount}
        emptyTitle="Say hello"
        emptyText={`You and ${other.fullName} can chat now. Only the two of you can see these messages.`}
        send={sendPeerMessage}
        hidden={{ chatId: chat.id }}
        disabledNotice={
          chat.canMessage ? undefined : (
            <div className="chat-blocked">
              <LockIcon size={15} />
              {chat.blockedByMe
                ? `You blocked ${other.fullName}. Unblock them from the ⋯ menu to send messages.`
                : "You can't message this person."}
            </div>
          )
        }
      />
    </>
  );
}
