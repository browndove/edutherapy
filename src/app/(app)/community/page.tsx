import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { pseudonym } from "@/lib/pseudonym";
import { COMMUNITY_TOPICS } from "@/lib/constants";
import { CloseIcon, FlagIcon, LockIcon, SearchIcon, ShieldIcon, UserSearchIcon } from "@/components/chat/Icons";
import { Composer } from "./Composer";
import { PostRow, hashtag, type PostView } from "./tw";

const WEEK = 7 * 86400000;

export default async function CommunityPage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string; sort?: string; q?: string }>;
}) {
  const user = await requireUser();
  const { topic, sort, q } = await searchParams;
  const activeTopic = topic && COMMUNITY_TOPICS.includes(topic) ? topic : undefined;
  const popular = sort === "top";
  const query = (q ?? "").trim().slice(0, 80);
  const isStaff = user.role !== "STUDENT";
  const since = new Date(Date.now() - WEEK);

  const where: Prisma.ThreadWhereInput = {
    hidden: false,
    ...(activeTopic ? { topic: activeTopic } : {}),
    ...(query
      ? { OR: [{ title: { contains: query, mode: "insensitive" } }, { body: { contains: query, mode: "insensitive" } }] }
      : {}),
    ...(popular ? { createdAt: { gte: since } } : {}),
  };

  const [threads, trending] = await Promise.all([
    prisma.thread.findMany({
      where,
      orderBy: popular ? [{ likes: { _count: "desc" } }, { createdAt: "desc" }] : { createdAt: "desc" },
      take: 60,
      include: {
        author: { select: { role: true } },
        likes: { where: { userId: user.id }, select: { userId: true } },
        _count: { select: { replies: { where: { hidden: false } }, likes: true } },
      },
    }),
    prisma.thread.groupBy({
      by: ["topic"],
      where: { hidden: false, createdAt: { gte: since } },
      _count: { _all: true },
      orderBy: { _count: { topic: "desc" } },
    }),
  ]);

  const posts: PostView[] = threads.map((t) => {
    const staff = t.author.role !== "STUDENT";
    const name = staff ? (t.author.role === "ADMIN" ? "Moderator" : "ATU Counsellor") : pseudonym(t.authorId, t.id);
    return {
      id: t.id,
      name,
      staff,
      seed: `${name}${t.id}`,
      createdAt: t.createdAt,
      topic: t.topic,
      title: t.title,
      body: t.body,
      likes: t._count.likes,
      liked: t.likes.length > 0,
      replies: t._count.replies,
      canReport: t.authorId !== user.id,
      badges:
        isStaff && t.flagged ? (
          <span className="tw-flag"><FlagIcon size={11} /> Follow up</span>
        ) : undefined,
    };
  });

  const tab = (label: string, on: boolean, params: Record<string, string | undefined>) => {
    const sp = new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][]);
    return (
      <Link href={`/community${sp.size ? `?${sp}` : ""}`} className={`tw-tab${on ? " active" : ""}`}>
        <span>{label}</span>
      </Link>
    );
  };
  const trendCount = new Map(trending.map((t) => [t.topic, t._count._all]));
  // Topics with posts this week, busiest first; the rest are offered as quick links.
  const hot = [...COMMUNITY_TOPICS].filter((t) => (trendCount.get(t) ?? 0) > 0).sort((a, b) => (trendCount.get(b) ?? 0) - (trendCount.get(a) ?? 0)).slice(0, 5);
  const quiet = COMMUNITY_TOPICS.filter((t) => !hot.includes(t));

  return (
    <div className="tw">
      <div className="tw-feed">
        <header className="tw-top">
          <div className="tw-top-title">
            <h1>Community</h1>
            <span><LockIcon size={12} /> Anonymous peer support</span>
          </div>
          <nav className="tw-tabs" aria-label="Feed">
            {tab("Latest", !popular, { topic: activeTopic, q: query || undefined })}
            {tab("Popular this week", popular, { topic: activeTopic, sort: "top", q: query || undefined })}
          </nav>
        </header>

        {(activeTopic || query) && (
          <div className="tw-filter">
            {activeTopic && <strong>{hashtag(activeTopic)}</strong>}
            {query && <span>Results for “{query}”</span>}
            <Link href={popular ? "/community?sort=top" : "/community"} className="tw-filter-clear" aria-label="Clear filter">
              <CloseIcon size={14} />
            </Link>
          </div>
        )}

        <Composer topics={COMMUNITY_TOPICS} defaultTopic={activeTopic} />

        {posts.length === 0 ? (
          <div className="tw-empty">
            <strong>{query || activeTopic ? "Nothing here yet" : "No posts yet"}</strong>
            <span>Be the first to start a conversation. Your name is never shown.</span>
          </div>
        ) : (
          posts.map((p) => <PostRow key={p.id} p={p} />)
        )}
      </div>

      <aside className="tw-side">
        <form action="/community" className="tw-search" role="search">
          <SearchIcon size={17} />
          <input type="search" name="q" defaultValue={query} placeholder="Search posts" aria-label="Search posts" />
          {activeTopic && <input type="hidden" name="topic" value={activeTopic} />}
        </form>

        <section className="tw-box">
          <h2>Trending at ATU</h2>
          {hot.length === 0 && <p className="tw-sub">Nothing trending yet this week.</p>}
          {hot.map((t, i) => (
            <Link key={t} href={`/community?topic=${encodeURIComponent(t)}`} className={`tw-trend${activeTopic === t ? " active" : ""}`}>
              <small>{i + 1} · Trending this week</small>
              <strong>{hashtag(t)}</strong>
              <small>{(trendCount.get(t) ?? 0).toLocaleString("en-GB")} post{trendCount.get(t) === 1 ? "" : "s"}</small>
            </Link>
          ))}
          {quiet.length > 0 && (
            <div className="tw-topic-chips">
              {quiet.map((t) => (
                <Link key={t} href={`/community?topic=${encodeURIComponent(t)}`} className={`tw-topic-chip${activeTopic === t ? " active" : ""}`}>
                  {hashtag(t)}
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="tw-box">
          <h2>You&apos;re anonymous here</h2>
          <p>Other students see a pseudonym that changes for every thread. Counsellors reply as “ATU Counsellor”.</p>
          <ul>
            <li>Be kind. Everyone here is going through something.</li>
            <li>Share experiences, not diagnoses or medical advice.</li>
            <li>Never post anyone&apos;s name or personal details.</li>
            <li>If someone may be at risk, report the post so a counsellor can follow up.</li>
          </ul>
        </section>

        <section className="tw-box">
          <h2>Want to talk privately?</h2>
          <p>A counsellor can listen one-to-one, in person, by phone or by video.</p>
          <Link href="/counsellors" className="tw-post-btn tw-post-btn-dark">
            <UserSearchIcon size={16} /> Find a counsellor
          </Link>
          <span className="tw-side-foot"><ShieldIcon size={12} /> Moderated by the ATU Counselling Unit</span>
        </section>
      </aside>
    </div>
  );
}
