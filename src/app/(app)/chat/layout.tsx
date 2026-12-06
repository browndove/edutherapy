import type { ReactNode } from "react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { TIME_ZONE } from "@/lib/format";
import { fmtDate, fmtTime, toDayKeyAccra } from "@/lib/chat-format";
import { ChatShell, type ChatListItem } from "@/components/chat/ChatShell";

const DAY = 24 * 60 * 60 * 1000;

function groupFor(d: Date, now: Date): string {
  if (toDayKeyAccra(d) === toDayKeyAccra(now)) return "Today";
  if (now.getTime() - d.getTime() < 7 * DAY) return "Previous 7 days";
  return "Older";
}

function shortWhen(d: Date, now: Date): string {
  if (toDayKeyAccra(d) === toDayKeyAccra(now)) return fmtTime(d);
  if (now.getTime() - d.getTime() < 7 * DAY) {
    return new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, weekday: "long" }).format(d);
  }
  return fmtDate(d);
}

export default async function AmaLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const now = new Date();

  const sessions = await prisma.chatSession.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
    take: 60,
    include: { messages: { orderBy: { createdAt: "desc" }, take: 1 } },
  });

  const items: ChatListItem[] = sessions.map((s) => ({
    id: s.id,
    href: `/chat/${s.id}`,
    name: s.title,
    preview: s.messages[0]?.content.replace(/\s+/g, " ") ?? "",
    time: shortWhen(s.updatedAt, now),
    unread: 0,
    avatarSeed: s.id,
    group: groupFor(s.updatedAt, now),
  }));

  return (
    <ChatShell
      title="Ask Ama"
      basePath="/chat"
      items={items}
      newHref="/chat"
      newLabel="New chat"
      emptyText="Your chats with Ama will appear here."
      aiList
    >
      {children}
    </ChatShell>
  );
}
