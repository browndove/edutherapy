import Link from "next/link";
import { notFound } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import type { PeerChatDetail } from "@/lib/api-types";
import { requireUser } from "@/lib/auth";
import { blockStudent, sendPeerMessage, unblockStudent } from "@/actions/peer";
import { Avatar } from "@/components/chat/Avatar";
import { ChatThread } from "@/components/chat/ChatThread";
import { Composer } from "@/components/chat/Composer";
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
          <div className="chat-head-sub">Student</div>
        </div>
        <div className="chat-head-actions">
          <form action={chat.blockedByMe ? unblockStudent : blockStudent}>
            <input type="hidden" name="userId" value={other.id} />
            <button type="submit" className={`btn btn-small ${chat.blockedByMe ? "btn-outline" : "btn-ghost chat-block-btn"}`}>
              {chat.blockedByMe ? "Unblock" : "Block"}
            </button>
          </form>
        </div>
      </header>

      <ChatThread
        myId={user.id}
        messages={chat.messages}
        firstUnreadId={chat.firstUnreadId}
        unreadCount={chat.unreadCount}
        emptyTitle="Say hello"
        emptyText={`You and ${other.fullName} can chat now. Only the two of you can see these messages.`}
        footer={
          chat.canMessage ? (
            <Composer action={sendPeerMessage} hidden={{ chatId: chat.id }} />
          ) : (
            <div className="chat-blocked">
              <LockIcon size={15} />
              {chat.blockedByMe
                ? `You blocked ${other.fullName}. Unblock them to send messages.`
                : "You can't message this person."}
            </div>
          )
        }
      />
    </>
  );
}
