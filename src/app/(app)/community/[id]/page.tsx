import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { pseudonym } from "@/lib/pseudonym";
import { markFlagReviewed, reportPost } from "@/actions/community";
import { setPostHidden } from "@/actions/admin";
import { CrisisNotice } from "@/components/CrisisNotice";
import { BackIcon, FlagIcon, LockIcon, ShieldIcon, UserSearchIcon } from "@/components/chat/Icons";
import { PostActions } from "../PostActions";
import { TwAvatar, hashtag, shortAgo, showTitle } from "../tw";
import { ReplyBox } from "./ReplyBox";

function displayName(role: string, authorId: string, threadId: string) {
  if (role === "ADMIN") return { name: "Moderator", staff: true };
  if (role === "COUNSELLOR") return { name: "ATU Counsellor", staff: true };
  return { name: pseudonym(authorId, threadId), staff: false };
}

const fullTime = (d: Date) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Accra",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    day: "numeric",
    month: "short",
    year: "numeric",
  })
    .format(d)
    .replace(/\b(am|pm)\b/, (m) => m.toUpperCase());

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

  const op = displayName(thread.author.role, thread.authorId, thread.id);
  const replyCount = thread.replies.filter((r) => !r.hidden).length;

  const staffTools = (kind: "thread" | "reply", itemId: string, flagged: boolean, hidden: boolean) =>
    (isStaff && flagged) || isAdmin ? (
      <div className="tw-staff-tools">
        {isStaff && flagged && (
          <form action={markFlagReviewed}>
            <input type="hidden" name="kind" value={kind} />
            <input type="hidden" name="id" value={itemId} />
            <button type="submit" className="tw-chip-btn">Mark followed up</button>
          </form>
        )}
        {isAdmin && (
          <form action={setPostHidden}>
            <input type="hidden" name="kind" value={kind} />
            <input type="hidden" name="id" value={itemId} />
            <input type="hidden" name="hidden" value={hidden ? "false" : "true"} />
            <button type="submit" className="tw-chip-btn danger">{hidden ? "Restore" : "Hide"}</button>
          </form>
        )}
      </div>
    ) : null;

  return (
    <div className="tw">
      <div className="tw-feed">
        <header className="tw-top tw-top-thread">
          <Link href="/community" className="tw-back" aria-label="Back to Community">
            <BackIcon size={20} />
          </Link>
          <h1>Post</h1>
        </header>

        {support && <div className="tw-notice"><CrisisNotice /></div>}
        {reported && <p className="form-ok tw-notice">Thanks. A moderator will review this post.</p>}

        <article className="tw-detail">
          <div className="tw-detail-head">
            <TwAvatar name={op.name} staff={op.staff} seed={`${op.name}${thread.id}`} big />
            <div>
              <strong className={op.staff ? "tw-staff" : ""}>
                {op.name} {op.staff && <span className="tw-verified"><ShieldIcon size={13} /></span>}
              </strong>
              <Link href={`/community?topic=${encodeURIComponent(thread.topic)}`} className="tw-tag">{hashtag(thread.topic)}</Link>
            </div>
            {thread.hidden && <span className="tw-flag">Hidden</span>}
            {isStaff && thread.flagged && <span className="tw-flag"><FlagIcon size={11} /> Follow up</span>}
          </div>
          {showTitle(thread.title, thread.body) && <p className="tw-detail-title">{thread.title}</p>}
          <p className="tw-detail-text">{thread.body}</p>
          <p className="tw-detail-time">
            <time dateTime={thread.createdAt.toISOString()}>{fullTime(thread.createdAt)}</time>
          </p>
          <div className="tw-detail-stats">
            <span><strong>{replyCount}</strong> {replyCount === 1 ? "Reply" : "Replies"}</span>
            <span><strong>{thread._count.likes}</strong> {thread._count.likes === 1 ? "Like" : "Likes"}</span>
          </div>
          <PostActions
            threadId={thread.id}
            href={`/community/${thread.id}`}
            replies={replyCount}
            likes={thread._count.likes}
            liked={thread.likes.length > 0}
            canReport={thread.authorId !== user.id}
            big
          />
          {staffTools("thread", thread.id, thread.flagged, thread.hidden)}
        </article>

        <ReplyBox
          threadId={thread.id}
          replyingTo={op.name}
          label={isStaff ? `Reply as ${isAdmin ? "Moderator" : "ATU Counsellor"}` : "Post your reply"}
          staff={isStaff}
        />

        {thread.replies.map((r) => {
          const who = displayName(r.author.role, r.authorId, thread.id);
          const isOp = r.authorId === thread.authorId && !who.staff;
          return (
            <article key={r.id} className={`tw-post tw-reply${r.hidden ? " is-hidden" : ""}`}>
              <TwAvatar name={who.name} staff={who.staff} seed={`${who.name}${thread.id}`} />
              <div className="tw-main">
                <div className="tw-head">
                  <strong className={who.staff ? "tw-staff" : ""}>{who.name}</strong>
                  {who.staff && <span className="tw-verified"><ShieldIcon size={13} /></span>}
                  {isOp && <span className="tw-op">Author</span>}
                  <span className="tw-sep">·</span>
                  <time dateTime={r.createdAt.toISOString()}>{shortAgo(r.createdAt)}</time>
                  {r.hidden && <span className="tw-flag">Hidden</span>}
                  {isStaff && r.flagged && <span className="tw-flag"><FlagIcon size={11} /> Follow up</span>}
                </div>
                <p className="tw-replying">Replying to <span>{op.name}</span></p>
                <p className="tw-text">{r.body}</p>
                <div className="tw-reply-foot">
                  {r.authorId !== user.id && (
                    <details className="tw-more">
                      <summary className="tw-act" aria-label="Report reply">
                        <span className="tw-act-ico"><FlagIcon size={15} /></span>
                      </summary>
                      <form action={reportPost} className="tw-more-pop">
                        <input type="hidden" name="threadId" value={thread.id} />
                        <input type="hidden" name="replyId" value={r.id} />
                        <strong>Report this reply</strong>
                        <input type="text" name="reason" placeholder="What's wrong with it?" maxLength={300} />
                        <button type="submit" className="hx-btn">Send report</button>
                      </form>
                    </details>
                  )}
                  {staffTools("reply", r.id, r.flagged, r.hidden)}
                </div>
              </div>
            </article>
          );
        })}
        {thread.replies.length === 0 && (
          <div className="tw-empty">
            <strong>No replies yet</strong>
            <span>Be the first to offer some support.</span>
          </div>
        )}
      </div>

      <aside className="tw-side">
        <section className="tw-box">
          <h2><LockIcon size={15} /> You&apos;re anonymous here</h2>
          <p>Other students see a pseudonym that changes for every thread. Counsellors reply as “ATU Counsellor”.</p>
        </section>
        <section className="tw-box">
          <h2>Want to talk privately?</h2>
          <p>A counsellor can listen one-to-one, in person, by phone or by video.</p>
          <Link href="/counsellors" className="tw-post-btn tw-post-btn-dark">
            <UserSearchIcon size={16} /> Find a counsellor
          </Link>
        </section>
      </aside>
    </div>
  );
}
