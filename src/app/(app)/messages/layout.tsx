import Link from "next/link";
import type { ReactNode } from "react";
import { api } from "@/lib/api";
import type { ApiMessage, ConversationSummary, PeerInbox } from "@/lib/api-types";
import { requireUser } from "@/lib/auth";
import { fmtDate, fmtTime, toDayKeyAccra } from "@/lib/chat-format";
import { ChatShell, type ChatListItem } from "@/components/chat/ChatShell";
import { LiveUpdates } from "@/components/chat/LiveUpdates";
import { ChevronRightIcon, UserPlusIcon } from "@/components/chat/Icons";

export default async function MessagesLayout({ children }: { children: ReactNode }) {
  const user = await requireUser(["STUDENT", "COUNSELLOR"]);
  const isStudent = user.role === "STUDENT";

  // Counsellor chats for everyone here; students also have chats with other students.
  const [conversations, peer] = await Promise.all([
    api<ConversationSummary[]>("/conversations"),
    isStudent ? api<PeerInbox>("/peer/chats") : Promise.resolve<PeerInbox>({ chats: [], requests: [] }),
  ]);

  const today = toDayKeyAccra(new Date());
  const row = (
    id: string,
    href: string,
    name: string,
    avatarSeed: string,
    last: ApiMessage | null,
    updatedAt: string,
    unread: number,
    tag?: string,
  ): ChatListItem & { sortKey: number } => {
    const when = new Date(last?.createdAt ?? updatedAt);
    return {
      id,
      href,
      name,
      preview: last ? `${last.senderId === user.id ? "You: " : ""}${last.body}` : "No messages yet",
      time: toDayKeyAccra(when) === today ? fmtTime(when) : fmtDate(when),
      unread,
      avatarSeed,
      tag,
      sortKey: when.getTime(),
    };
  };

  const items = [
    ...conversations.map((c) =>
      row(c.id, `/messages/${c.id}`, c.other.fullName, c.other.id, c.lastMessage, c.updatedAt, c.unread),
    ),
    ...peer.chats.map((c) =>
      row(c.id, `/messages/peer/${c.id}`, c.other.fullName, c.other.id, c.lastMessage, c.updatedAt, c.unread, "Student"),
    ),
  ]
    .sort((a, b) => b.sortKey - a.sortKey)
    .map(({ sortKey: _sortKey, ...item }) => item);

  const requests = peer.requests.length;

  return (
    <ChatShell
      title="Messages"
      basePath="/messages"
      items={items}
      newHref={isStudent ? "/messages/new" : undefined}
      newLabel="New chat"
      emptyText={
        isStudent
          ? "No conversations yet. Message a counsellor, or start a chat with another student."
          : "No student has messaged you yet."
      }
      listTop={
        requests > 0 ? (
          <Link href="/messages/requests" className="chat-requests-link">
            <span className="chat-requests-icon"><UserPlusIcon size={18} /></span>
            <span className="chat-requests-text">
              <strong>Chat requests</strong>
              <span>{requests} student{requests === 1 ? "" : "s"} would like to chat</span>
            </span>
            <span className="count">{requests}</span>
            <ChevronRightIcon size={16} />
          </Link>
        ) : null
      }
    >
      {children}
      <LiveUpdates />
    </ChatShell>
  );
}
