import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { timeAgo } from "@/lib/format";
import { pseudonym } from "@/lib/pseudonym";
import { COMMUNITY_TOPICS } from "@/lib/constants";
import { NewThreadForm } from "./NewThreadForm";
import { ChatIcon, FlagIcon, HeartIcon, LockIcon, ShieldIcon, SparkleIcon, UsersIcon } from "@/components/chat/Icons";
import { PageHero } from "@/components/PageHero";
import { EmptyState, Watermark } from "@/components/Illustrations";

export default async function CommunityPage({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const user = await requireUser();
  const { topic } = await searchParams;
  const activeTopic = topic && COMMUNITY_TOPICS.includes(topic) ? topic : undefined;
  const isStaff = user.role !== "STUDENT";

  const threads = await prisma.thread.findMany({
    where: { hidden: false, ...(activeTopic ? { topic: activeTopic } : {}) },
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      author: { select: { role: true } },
      likes: { where: { userId: user.id }, select: { userId: true } },
      _count: { select: { replies: { where: { hidden: false } }, likes: true } },
    },
  });

  return (
    <div className="bento">
      <div className="span-12">
        <PageHero
          eyebrow="Anonymous peer support"
          icon={<UsersIcon size={15} />}
          title="Community"
          text="Share and support each other anonymously. Other students only see a pseudonym, and counsellors reply under their role."
          art="chat"
        />
      </div>

      <div className="span-8" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <div className="pill-row filter-scroll">
          <Link href="/community" className={`pill${!activeTopic ? " active" : ""}`}>All topics</Link>
          {COMMUNITY_TOPICS.map((t) => (
            <Link key={t} href={`/community?topic=${encodeURIComponent(t)}`} className={`pill${activeTopic === t ? " active" : ""}`}>
              {t}
            </Link>
          ))}
        </div>

        {threads.length === 0 && (
          <section className="tile">
            <EmptyState art="chat" title="No posts yet" text="Be the first to start a conversation. Your name is never shown." />
          </section>
        )}
        {threads.map((t) => {
          const staffAuthor = t.author.role !== "STUDENT";
          const name = staffAuthor ? (t.author.role === "ADMIN" ? "Moderator" : "ATU Counsellor") : pseudonym(t.authorId, t.id);
          return (
            <Link key={t.id} href={`/community/${t.id}`} className="tile post-card">
              <div className="post-meta">
                <span className={`icon-circle ${staffAuthor ? "dark" : ""}`} style={{ width: 34, height: 34 }}>
                  {staffAuthor ? <ShieldIcon size={15} /> : <LockIcon size={14} />}
                </span>
                <span className={`author${staffAuthor ? " author-staff" : ""}`}>{name}</span>
                <span>{timeAgo(t.createdAt)}</span>
                <span className="badge" style={{ marginLeft: "auto" }}>{t.topic}</span>
                {isStaff && t.flagged && <span className="badge badge-warn"><FlagIcon size={12} /> Follow up</span>}
              </div>
              <h3 style={{ margin: "0.2rem 0 0" }}>{t.title}</h3>
              <p className="post-body" style={{ margin: 0 }}>{t.body.length > 220 ? `${t.body.slice(0, 220)}...` : t.body}</p>
              <div className="post-meta">
                <span className="stat-inline" style={{ color: t.likes.length ? "#c2410c" : undefined }}><HeartIcon size={14} /> {t._count.likes}</span>
                <span className="stat-inline"><ChatIcon size={14} /> {t._count.replies} {t._count.replies === 1 ? "reply" : "replies"}</span>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="span-4 bento-start" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <section className="tile">
          <Watermark corner="br" size={180} />
          <h2 className="tile-title"><span className="icon-circle"><SparkleIcon size={18} /></span> Start a thread</h2>
          <p className="muted small" style={{ margin: 0 }}>
            Your name is never shown to other students. Please don&apos;t include names or details that could identify
            you or others.
          </p>
          <NewThreadForm topics={COMMUNITY_TOPICS} defaultTopic={activeTopic} />
        </section>
        <section className="tile tile-forest">
          <Watermark corner="br" size={160} />
          <h3 className="tile-title"><ShieldIcon size={18} /> Community guidelines</h3>
          <ul className="small" style={{ margin: 0, paddingLeft: "1.1rem", color: "rgba(255,255,255,0.85)" }}>
            <li>Be kind. Everyone here is going through something.</li>
            <li>Share experiences, not diagnoses or medical advice.</li>
            <li>Never post anyone&apos;s name or personal details.</li>
            <li>If someone may be at risk, report the post so a counsellor can follow up.</li>
          </ul>
        </section>
      </div>
    </div>
  );
}
