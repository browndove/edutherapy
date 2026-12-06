import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { timeAgo } from "@/lib/format";
import { resolveReport, setPostHidden } from "@/actions/admin";
import { markFlagReviewed } from "@/actions/community";
import { PageHero } from "@/components/PageHero";
import { ConfirmButton } from "@/components/ConfirmButton";
import { SubmitButton } from "@/components/SubmitButton";
import { EmptyState } from "@/components/Illustrations";
import { CheckIcon, ChevronRightIcon, EyeOffIcon, FlagIcon, LifeBuoyIcon, ShieldIcon } from "@/components/chat/Icons";

import { Kpi } from "@/components/Kpi";

type ReportGroup = {
  key: string;
  kind: "thread" | "reply";
  postId: string;
  threadId: string;
  threadTitle: string;
  body: string;
  hidden: boolean;
  reasons: { reason: string; at: Date }[];
  latest: Date;
};

export default async function Moderation() {
  await requireUser(["ADMIN"]);
  const [reports, flaggedThreads, flaggedReplies, recentlyResolved] = await Promise.all([
    prisma.report.findMany({
      where: { resolved: false },
      orderBy: { createdAt: "desc" },
      include: { thread: true, reply: { include: { thread: { select: { id: true, title: true } } } } },
    }),
    prisma.thread.findMany({ where: { flagged: true }, orderBy: { createdAt: "desc" } }),
    prisma.reply.findMany({
      where: { flagged: true },
      orderBy: { createdAt: "desc" },
      include: { thread: { select: { id: true, title: true } } },
    }),
    prisma.activityLog.findMany({
      where: { action: { in: ["Hid thread", "Hid reply", "Dismissed report", "Restored thread", "Restored reply"] } },
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { user: { select: { fullName: true } } },
    }),
  ]);

  // Several students may report the same post: show it once, with every reason.
  const groups = new Map<string, ReportGroup>();
  for (const r of reports) {
    const kind = r.reply ? "reply" : "thread";
    const postId = r.reply?.id ?? r.thread?.id;
    if (!postId) continue;
    const key = `${kind}:${postId}`;
    const g = groups.get(key) ?? {
      key,
      kind,
      postId,
      threadId: r.reply?.thread.id ?? r.thread?.id ?? postId,
      threadTitle: r.reply?.thread.title ?? r.thread?.title ?? "",
      body: r.reply?.body ?? r.thread?.body ?? "",
      hidden: r.reply?.hidden ?? r.thread?.hidden ?? false,
      reasons: [],
      latest: r.createdAt,
    };
    g.reasons.push({ reason: r.reason, at: r.createdAt });
    if (r.createdAt > g.latest) g.latest = r.createdAt;
    groups.set(key, g);
  }
  const reportGroups = [...groups.values()].sort((a, b) => b.reasons.length - a.reasons.length || b.latest.getTime() - a.latest.getTime());

  const flagged = [
    ...flaggedThreads.map((t) => ({ kind: "thread" as const, id: t.id, threadId: t.id, title: t.title, body: t.body, at: t.createdAt })),
    ...flaggedReplies.map((r) => ({ kind: "reply" as const, id: r.id, threadId: r.thread.id, title: r.thread.title, body: r.body, at: r.createdAt })),
  ].sort((a, b) => b.at.getTime() - a.at.getTime());

  return (
    <div className="bento">
      <div className="span-12">
        <PageHero
          eyebrow="Administration"
          icon={<ShieldIcon size={15} />}
          title="Moderation"
          text="Posts students reported, and posts flagged because someone may be at risk. Flagged posts stay visible so a counsellor can reply with support. Hide a post only if it breaks the community rules."
          art="lotus"
        />
      </div>

      <Kpi className="span-4" tone={2} icon="shield" art="flag" value={reportGroups.length} label={`Reported post${reportGroups.length === 1 ? "" : "s"} to review`} />
      <Kpi className="span-4" tone={5} icon="heart" art="heart" value={flagged.length} label="Flagged for follow-up" />
      <Kpi className="span-4" tone={1} icon="files" art="shield" value={reports.length} label={`Open report${reports.length === 1 ? "" : "s"} in total`} />

      <section className="tile span-7 bento-start">
        <h2 className="tile-title"><span className="icon-circle sand"><FlagIcon size={16} /></span> Reported posts</h2>
        {reportGroups.length === 0 && <EmptyState art="calm" title="No open reports" text="Nothing needs your attention right now." />}
        {reportGroups.map((g) => (
          <article key={g.key} className="mod-card">
            <div className="post-meta">
              <span className="badge">{g.kind}</span>
              <span>{g.reasons.length > 1 ? `Reported ${g.reasons.length} times` : "Reported once"} · latest {timeAgo(g.latest)}</span>
              {g.hidden && <span className="badge badge-cancelled">Hidden</span>}
            </div>
            <p className="small muted" style={{ margin: 0 }}>In &quot;{g.threadTitle}&quot;</p>
            <blockquote className="mod-quote">{g.body}</blockquote>
            <ul className="mod-reasons">
              {g.reasons.map((r, i) => (
                <li key={i}><FlagIcon size={13} /> {r.reason} <span className="muted">· {timeAgo(r.at)}</span></li>
              ))}
            </ul>
            <div className="row mod-actions">
              <Link href={`/community/${g.threadId}`} className="btn btn-small btn-ghost">Open thread <ChevronRightIcon size={14} /></Link>
              {!g.hidden ? (
                <ConfirmButton
                  action={setPostHidden}
                  fields={{ kind: g.kind, id: g.postId, hidden: "true" }}
                  label={<><EyeOffIcon size={14} /> Hide post</>}
                  buttonClass="btn btn-small btn-danger"
                  question="Hide it from everyone and close these reports?"
                  confirmLabel="Hide post"
                  pendingText="Hiding..."
                />
              ) : (
                <form action={setPostHidden}>
                  <input type="hidden" name="kind" value={g.kind} />
                  <input type="hidden" name="id" value={g.postId} />
                  <input type="hidden" name="hidden" value="false" />
                  <SubmitButton className="btn btn-small btn-outline" pendingText="...">Restore post</SubmitButton>
                </form>
              )}
              <form action={resolveReport}>
                <input type="hidden" name="kind" value={g.kind} />
                <input type="hidden" name="postId" value={g.postId} />
                <SubmitButton className="btn btn-small btn-outline" pendingText="Closing..."><CheckIcon size={14} /> Post is fine, close</SubmitButton>
              </form>
            </div>
          </article>
        ))}
      </section>

      <div className="span-5 bento-start stack">
        <section className="tile tile-mint">
          <h2 className="tile-title"><span className="icon-circle" style={{ background: "#fff" }}><ShieldIcon size={16} /></span> Flagged for follow-up</h2>
          <p className="small" style={{ margin: 0, color: "var(--forest)" }}>
            These posts mention words linked to risk. Make sure a counsellor has replied with support, then mark them followed up.
          </p>
          {flagged.length === 0 && <p className="small muted" style={{ margin: 0 }}>Nothing flagged.</p>}
          {flagged.map((p) => (
            <article key={`${p.kind}:${p.id}`} className="mod-card mod-card-soft">
              <div className="post-meta">
                <span className="badge badge-warn">{p.kind}</span>
                <span>{timeAgo(p.at)}</span>
              </div>
              <p className="small muted" style={{ margin: 0 }}>In &quot;{p.title}&quot;</p>
              <blockquote className="mod-quote">{p.body}</blockquote>
              <div className="row mod-actions">
                <Link href={`/community/${p.threadId}`} className="btn btn-small btn-light">Open thread <ChevronRightIcon size={14} /></Link>
                <form action={markFlagReviewed}>
                  <input type="hidden" name="kind" value={p.kind} />
                  <input type="hidden" name="id" value={p.id} />
                  <SubmitButton className="btn btn-small btn-outline" pendingText="Saving..."><CheckIcon size={14} /> Followed up</SubmitButton>
                </form>
              </div>
            </article>
          ))}
          <p className="mod-crisis"><LifeBuoyIcon size={15} /> If someone may be in immediate danger, call 112 and alert the ATU Counselling Unit straight away.</p>
        </section>

        <section className="tile">
          <h2 className="tile-title">Recent decisions</h2>
          {recentlyResolved.length === 0 ? (
            <p className="small muted" style={{ margin: 0 }}>No moderation decisions yet.</p>
          ) : (
            <ul className="mod-history">
              {recentlyResolved.map((l) => (
                <li key={l.id}>
                  <strong>{l.action}</strong>
                  <span className="muted">{l.user?.fullName ?? "System"} · {timeAgo(l.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
          <Link href="/admin/logs?q=report" className="small">See the full activity log <ChevronRightIcon size={13} /></Link>
        </section>
      </div>
    </div>
  );
}
