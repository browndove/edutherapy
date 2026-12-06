import Link from "next/link";
import { redirect } from "next/navigation";
import { api } from "@/lib/api";
import type { PeerInbox } from "@/lib/api-types";
import { requireUser } from "@/lib/auth";
import { fmtDate } from "@/lib/chat-format";
import { acceptChatRequest, blockStudent, declineChatRequest } from "@/actions/peer";
import { Avatar } from "@/components/chat/Avatar";
import { BackIcon, CheckIcon, CloseIcon } from "@/components/chat/Icons";
import { EmptyState } from "@/components/Illustrations";

export default async function ChatRequestsPage() {
  const user = await requireUser(["STUDENT", "COUNSELLOR"]);
  if (user.role !== "STUDENT") redirect("/messages");
  const { requests } = await api<PeerInbox>("/peer/chats");

  return (
    <div className="side-page">
      <header className="chat-head">
        <Link href="/messages" className="icon-btn chat-back" aria-label="Back to conversations"><BackIcon /></Link>
        <div className="chat-head-info">
          <div className="chat-head-name">Chat requests</div>
          <div className="chat-head-sub">Students who&apos;d like to chat with you</div>
        </div>
      </header>

      <div className="side-page-body">
        {requests.length === 0 ? (
          <EmptyState art="chat" title="No requests" text="When a student asks to chat with you, it shows up here." />
        ) : (
          <ul className="req-list">
            {requests.map((r) => (
              <li key={r.id} className="req-card">
                <div className="req-top">
                  <Avatar name={r.sender.fullName} seed={r.sender.id} />
                  <div className="req-who">
                    <strong>{r.sender.fullName}</strong>
                    <span>Student · asked {fmtDate(new Date(r.createdAt))}</span>
                  </div>
                </div>
                {r.note && <p className="req-note">&ldquo;{r.note}&rdquo;</p>}
                <div className="req-actions">
                  <form action={acceptChatRequest}>
                    <input type="hidden" name="requestId" value={r.id} />
                    <button type="submit" className="btn btn-small"><CheckIcon size={15} /> Accept</button>
                  </form>
                  <form action={declineChatRequest}>
                    <input type="hidden" name="requestId" value={r.id} />
                    <button type="submit" className="btn btn-small btn-outline"><CloseIcon size={15} /> Decline</button>
                  </form>
                  <form action={blockStudent}>
                    <input type="hidden" name="userId" value={r.sender.id} />
                    <button type="submit" className="btn btn-small btn-ghost req-block">Block</button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
        <p className="req-foot">Declining is private: they won&apos;t be told, and they can&apos;t ask you again.</p>
      </div>
    </div>
  );
}
