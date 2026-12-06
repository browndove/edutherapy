import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { ChatIcon } from "@/components/chat/Icons";

export default async function MessagesHome() {
  const user = await requireUser(["STUDENT", "COUNSELLOR"]);
  return (
    <div className="chat-hello">
      <span className="chat-hello-icon" aria-hidden><ChatIcon size={32} /></span>
      <h2>EduTherapy Messages</h2>
      <p>
        {user.role === "STUDENT"
          ? "Pick a conversation from the list to message your counsellor. For urgent help, don't wait for a reply: use the support contacts on your home page."
          : "Pick a conversation from the list to reply to a student."}
      </p>
      {user.role === "STUDENT" && (
        <Link href="/counsellors" className="btn btn-small"><ChatIcon size={15} /> Message a counsellor</Link>
      )}
    </div>
  );
}
