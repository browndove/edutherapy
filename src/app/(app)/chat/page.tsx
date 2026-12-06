import { requireUser } from "@/lib/auth";
import { AmaConversation } from "@/components/chat/AmaConversation";
import { greetingFor } from "@/lib/chat-format";

export default async function NewAmaChat() {
  const user = await requireUser();
  return (
    <AmaConversation
      sessionId={null}
      initialMessages={[]}
      greeting={`${greetingFor(new Date())}, ${user.fullName.split(" ")[0]}`}
    />
  );
}
