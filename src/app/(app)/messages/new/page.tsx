import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { GlassIcon } from "@/components/GlassIcon";
import { ArrowRightIcon, BackIcon, LockIcon } from "@/components/chat/Icons";
import { NewChatForm } from "./NewChatForm";
import { StudentSearch } from "./StudentSearch";

export default async function NewChatPage() {
  const user = await requireUser(["STUDENT", "COUNSELLOR"]);
  if (user.role !== "STUDENT") redirect("/messages");

  return (
    <div className="side-page">
      <header className="chat-head">
        <Link href="/messages" className="icon-btn chat-back" aria-label="Back to conversations"><BackIcon /></Link>
        <div className="chat-head-info">
          <div className="chat-head-name">New chat</div>
          <div className="chat-head-sub">Message a counsellor or another student</div>
        </div>
      </header>

      <div className="side-page-body">
        <Link href="/counsellors" className="newchat-option">
          <span className="newchat-icon"><GlassIcon name="find" size={24} /></span>
          <span>
            <strong>Message a counsellor</strong>
            <span>Pick a counsellor and send a private message.</span>
          </span>
          <ArrowRightIcon size={18} />
        </Link>

        <section className="newchat-card">
          <div className="newchat-card-head">
            <span className="newchat-icon"><GlassIcon name="community" size={24} /></span>
            <div>
              <h2>Chat with a student</h2>
              <p>They&apos;ll get a request, and you can chat once they accept.</p>
            </div>
          </div>
          <StudentSearch />
          <details className="newchat-alt">
            <summary>Or use their university email or student ID</summary>
            <NewChatForm />
          </details>
          <ul className="newchat-rules">
            <li><LockIcon size={14} /> Search shows names only, never emails or student IDs.</li>
            <li><LockIcon size={14} /> If they decline, you won&apos;t be told, and you can&apos;t ask again.</li>
            <li><LockIcon size={14} /> Anyone can block you, and you can block anyone.</li>
          </ul>
        </section>
      </div>
    </div>
  );
}
