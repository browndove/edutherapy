import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fmtTime, greetingFor } from "@/lib/chat-format";
import { looksLikeCrisis } from "@/lib/crisis";
import { AmaConversation } from "@/components/chat/AmaConversation";

export default async function AmaChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const session = await prisma.chatSession.findFirst({
    where: { id, userId: user.id },
    include: { messages: { orderBy: { createdAt: "asc" } } },
  });
  if (!session) notFound();

  const messages = session.messages.map((m) => ({
    id: m.id,
    role: m.role === "USER" ? ("user" as const) : ("assistant" as const),
    content: m.content,
    time: fmtTime(m.createdAt),
  }));
  const lastUser = [...session.messages].reverse().find((m) => m.role === "USER");

  return (
    <AmaConversation
      key={session.id}
      sessionId={session.id}
      greeting={`${greetingFor(new Date())}, ${user.fullName.split(" ")[0]}`}
      initialMessages={messages}
      initialCrisis={lastUser ? looksLikeCrisis(lastUser.content) : false}
    />
  );
}
