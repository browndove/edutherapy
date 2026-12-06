import type { ReactNode } from "react";
import { api } from "@/lib/api";
import type { ConversationSummary } from "@/lib/api-types";
import { requireUser } from "@/lib/auth";
import { fmtDate, fmtTime, toDayKeyAccra } from "@/lib/chat-format";
import { ChatShell, type ChatListItem } from "@/components/chat/ChatShell";
import { LiveUpdates } from "@/components/chat/LiveUpdates";

export default async function MessagesLayout({ children }: { children: ReactNode }) {
  const user = await requireUser(["STUDENT", "COUNSELLOR"]);
  const isStudent = user.role === "STUDENT";

  const conversations = await api<ConversationSummary[]>("/conversations");

  const today = toDayKeyAccra(new Date());
  const items: ChatListItem[] = conversations.map((c) => {
    const last = c.lastMessage;
    const when = new Date(last?.createdAt ?? c.updatedAt);
    return {
      id: c.id,
      href: `/messages/${c.id}`,
      name: c.other.fullName,
      preview: last ? `${last.senderId === user.id ? "You: " : ""}${last.body}` : "No messages yet",
      time: toDayKeyAccra(when) === today ? fmtTime(when) : fmtDate(when),
      unread: c.unread,
      avatarSeed: c.other.id,
    };
  });

  return (
    <ChatShell
      title="Messages"
      basePath="/messages"
      items={items}
      newHref={isStudent ? "/counsellors" : undefined}
      newLabel="Message a counsellor"
      emptyText={isStudent ? "No conversations yet. Start one from the counsellor list." : "No student has messaged you yet."}
    >
      {children}
      <LiveUpdates />
    </ChatShell>
  );
}
