import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { timeAgo } from "@/lib/format";
import { pseudonym } from "@/lib/pseudonym";
import { markFlagReviewed, replyToThread, reportPost, toggleLike } from "@/actions/community";
import { setPostHidden } from "@/actions/admin";
import { CrisisNotice } from "@/components/CrisisNotice";
import { SubmitButton } from "@/components/SubmitButton";
import { ArrowLeftIcon, ChatIcon, FlagIcon, HeartIcon, LockIcon, UserSearchIcon } from "@/components/chat/Icons";
import { Watermark } from "@/components/Illustrations";

function displayName(role: string, authorId: string, threadId: string, isOp: boolean) {
  if (role === "ADMIN") return { name: "Moderator", staff: true };
  if (role === "COUNSELLOR") return { name: "ATU Counsellor", staff: true };
  return { name: `${pseudonym(authorId, threadId)}${isOp ? " (author)" : ""}`, staff: false };
}

export default async function ThreadPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ support?: string; reported?: string }>;
}) {
  const { id } = await params;
  const { support, reported } = await searchParams;
  const user = await requireUser();
  const isStaff = user.role !== "STUDENT";
  const isAdmin = user.role === "ADMIN";

  const thread = await prisma.thread.findUnique({
    where: { id },
    include: {
      author: { select: { role: true } },
      likes: { where: { userId: user.id }, select: { userId: true } },
      _count: { select: { likes: true } },
      replies: {
        where: isAdmin ? {} : { hidden: false },
        orderBy: { createdAt: "asc" },
        include: { author: { select: { role: true } } },
      },
    },
  });
  if (!thread || (thread.hidden && !isAdmin)) notFound();

  const op = displayName(thread.author.role, thread.authorId, thread.id, false);
  const liked = thread.likes.length > 0;

  return (
    <div className="bento">
      <div className="span-12">
        <Link href="/community" className="back-link"><ArrowLeftIcon /> Community</Link>
      </div>

      {support && <div className="span-12"><CrisisNotice /></div>}
      {reported && <p className="form-ok span-12">Thanks. A moderator will review this post.</p>}

      <div className="span-8" style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>
      <article className="tile" style={{ padding: "1.7rem" }}>
        <Watermark corner="br" size={200} />
        <div className="post-meta">
          <span className={`author${op.staff ? " author-staff" : ""}`}>{op.name}</span>
          <span>{timeAgo(thread.createdAt)}</span>
          <span className="badge">{thread.topic}</span>
          {thread.hidden && <span className="badge badge-cancelled">Hidden</span>}
          {isStaff && thread.flagged && <span className="badge badge-warn"><FlagIcon size={12} /> Follow up</span>}
        </div>
        <h1 style={{ margin: "0.3rem 0 0", fontSize: "1.6rem" }}>{thread.title}</h1>
        <p className="post-body">{thread.body}</p>
        <div className="row">
          <form action={toggleLike}>
            <input type="hidden" name="threadId" value={thread.id} />
            <button type="submit" className="btn btn-small btn-ghost like-btn" aria-pressed={liked} aria-label={liked ? "Unlike" : "Like"}>
              <HeartIcon /> {thread._count.likes}
            </button>
          </form>
          {isStaff && thread.flagged && (
            <form action={markFlagReviewed}>
              <input type="hidden" name="kind" value="thread" />
              <input type="hidden" name="id" value={thread.id} />
              <button type="submit" className="btn btn-small btn-outline">Mark followed up</button>
            </form>
          )}
          {isAdmin && (
            <form action={setPostHidden}>
              <input type="hidden" name="kind" value="thread" />
              <input type="hidden" name="id" value={thread.id} />
              <input type="hidden" name="hidden" value={thread.hidden ? "false" : "true"} />
              <button type="submit" className="btn btn-small btn-danger">{thread.hidden ? "Restore" : "Hide"}</button>
            </form>
          )}
          {thread.authorId !== user.id && (
            <details className="report">
              <summary><FlagIcon size={12} /> Report</summary>
              <form action={reportPost}>
                <input type="hidden" name="threadId" value={thread.id} />
                <input type="text" name="reason" placeholder="What's wrong with this post?" maxLength={300} />
                <button type="submit" className="btn btn-small btn-ghost">Send</button>
              </form>
            </details>
          )}
        </div>
      </article>

      <div className="tile">
        <h2 className="tile-title"><span className="icon-circle"><ChatIcon size={18} /></span> {thread.replies.length} {thread.replies.length === 1 ? "reply" : "replies"}</h2>
        {thread.replies.map((r) => {
          const who = displayName(r.author.role, r.authorId, thread.id, r.authorId === thread.authorId);
          return (
            <div key={r.id} className="post">
              <div className="post-meta">
                <span className={`author${who.staff ? " author-staff" : ""}`}>{who.name}</span>
                <span>{timeAgo(r.createdAt)}</span>
                {r.hidden && <span className="badge badge-cancelled">Hidden</span>}
                {isStaff && r.flagged && <span className="badge badge-warn"><FlagIcon size={12} /> Follow up</span>}
              </div>
              <p className="post-body">{r.body}</p>
              <div className="row">
                {isStaff && r.flagged && (
                  <form action={markFlagReviewed}>
                    <input type="hidden" name="kind" value="reply" />
                    <input type="hidden" name="id" value={r.id} />
                    <button type="submit" className="btn btn-small btn-outline">Mark followed up</button>
                  </form>
                )}
                {isAdmin && (
                  <form action={setPostHidden}>
                    <input type="hidden" name="kind" value="reply" />
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="hidden" value={r.hidden ? "false" : "true"} />
                    <button type="submit" className="btn btn-small btn-danger">{r.hidden ? "Restore" : "Hide"}</button>
                  </form>
                )}
                {r.authorId !== user.id && (
                  <details className="report">
                    <summary><FlagIcon size={12} /> Report</summary>
                    <form action={reportPost}>
                      <input type="hidden" name="threadId" value={thread.id} />
                      <input type="hidden" name="replyId" value={r.id} />
                      <input type="text" name="reason" placeholder="What's wrong with this reply?" maxLength={300} />
                      <button type="submit" className="btn btn-small btn-ghost">Send</button>
                    </form>
                  </details>
                )}
              </div>
            </div>
          );
        })}

        <form action={replyToThread} className="stack" style={{ marginTop: "1rem" }}>
          <input type="hidden" name="threadId" value={thread.id} />
          <label htmlFor="reply">
            {isStaff ? `Reply as ${user.role === "ADMIN" ? "Moderator" : "ATU Counsellor"}` : "Reply anonymously"}
          </label>
          <textarea id="reply" name="body" maxLength={2000} required />
          <div><SubmitButton pendingText="Posting...">Post reply</SubmitButton></div>
        </form>
      </div>
      </div>

      <div className="span-4 bento-start" style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>
        <section className="tile tile-mint">
          <h3 className="tile-title"><span className="icon-circle" style={{ background: "#fff" }}><LockIcon size={16} /></span> You&apos;re anonymous here</h3>
          <p className="small muted" style={{ margin: 0 }}>
            Other students see a pseudonym that changes for every thread. Counsellors reply as &quot;ATU Counsellor&quot;.
          </p>
        </section>
        <section className="tile tile-sand">
          <h3 className="tile-title"><span className="icon-circle sand" style={{ background: "#fff" }}><UserSearchIcon size={16} /></span> Want to talk privately?</h3>
          <p className="small muted" style={{ margin: 0 }}>A counsellor can listen one-to-one, in person, by phone or by video.</p>
          <div className="tile-foot"><Link href="/counsellors" className="btn btn-small">Find a counsellor</Link></div>
        </section>
      </div>
    </div>
  );
}
