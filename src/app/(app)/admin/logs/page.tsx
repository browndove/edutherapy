import type { Prisma, Role } from "@prisma/client";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fmtTime } from "@/lib/format";
import { dayLabel, toDayKeyAccra } from "@/lib/chat-format";
import { PageHero } from "@/components/PageHero";
import { Avatar } from "@/components/chat/Avatar";
import { EmptyState } from "@/components/Illustrations";
import { LogIcon, SearchIcon } from "@/components/chat/Icons";

const PAGE = 100;
const ROLES: Role[] = ["STUDENT", "COUNSELLOR", "ADMIN"];
const ROLE_LABEL: Record<Role, string> = { STUDENT: "Students", COUNSELLOR: "Counsellors", ADMIN: "Admins" };

export default async function ActivityLogPage({ searchParams }: { searchParams: Promise<{ q?: string; role?: string; page?: string }> }) {
  await requireUser(["ADMIN"]);
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 80);
  const role = ROLES.find((r) => r === sp.role);
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);

  const where: Prisma.ActivityLogWhereInput = {
    ...(role ? { user: { role } } : {}),
    ...(q
      ? {
          OR: [
            { action: { contains: q, mode: "insensitive" } },
            { details: { contains: q, mode: "insensitive" } },
            { user: { fullName: { contains: q, mode: "insensitive" } } },
          ],
        }
      : {}),
  };

  const [logs, total] = await Promise.all([
    prisma.activityLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE,
      take: PAGE,
      include: { user: { select: { id: true, fullName: true, role: true } } },
    }),
    prisma.activityLog.count({ where }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE));

  // Group by day for a readable timeline.
  const groups: { label: string; items: typeof logs }[] = [];
  for (const l of logs) {
    const last = groups[groups.length - 1];
    if (last && toDayKeyAccra(last.items[0].createdAt) === toDayKeyAccra(l.createdAt)) last.items.push(l);
    else groups.push({ label: dayLabel(l.createdAt), items: [l] });
  }

  const href = (over: Partial<{ q: string; role: string; page: number }>) => {
    const n = { q, role: role ?? "", page: 1, ...over };
    const p = new URLSearchParams();
    if (n.q) p.set("q", n.q);
    if (n.role) p.set("role", n.role);
    if (n.page > 1) p.set("page", String(n.page));
    const s = p.toString();
    return `/admin/logs${s ? `?${s}` : ""}`;
  };

  return (
    <div className="bento">
      <div className="span-12">
        <PageHero
          eyebrow="Administration"
          icon={<LogIcon size={15} />}
          title="Activity log"
          text="Logins, bookings, cancellations and admin changes, newest first. Useful for accountability and troubleshooting."
          art="hills"
        />
      </div>

      <section className="tile span-12 library">
        <div className="library-head">
          <h2 className="tile-title">
            Activity <span className="muted small">{total} {total === 1 ? "entry" : "entries"}</span>
          </h2>
          <form className="library-search" role="search" action="/admin/logs">
            <SearchIcon />
            <label htmlFor="log-q" className="sr-only">Search the activity log</label>
            <input id="log-q" name="q" type="search" defaultValue={q} placeholder="Action, person or detail" />
            {role && <input type="hidden" name="role" value={role} />}
          </form>
        </div>
        <nav className="pill-row" aria-label="Filter by who did it">
          <Link href={href({ role: "" })} className={`pill${!role ? " active" : ""}`}>Everyone</Link>
          {ROLES.map((r) => (
            <Link key={r} href={href({ role: r })} className={`pill${role === r ? " active" : ""}`}>{ROLE_LABEL[r]}</Link>
          ))}
        </nav>
      </section>

      {groups.length === 0 && (
        <section className="tile span-12">
          <EmptyState art="calendar" title={q || role ? "Nothing matches" : "No activity yet"} text={q || role ? "Try another word, or clear the filters." : undefined}>
            {(q || role) && <Link href="/admin/logs" className="btn btn-outline">Clear filters</Link>}
          </EmptyState>
        </section>
      )}
      {groups.map((g) => (
        <section key={`${g.label}-${g.items[0].id}`} className="tile span-12">
          <h2 className="tile-title">{g.label}</h2>
          <ul className="log-list">
            {g.items.map((l) => (
              <li key={l.id} className="log-row">
                {l.user ? <Avatar name={l.user.fullName} seed={l.user.id} size="md" /> : <span className="icon-circle"><LogIcon size={18} /></span>}
                <div className="lib-main">
                  <strong className="lib-title">{l.action}</strong>
                  <span className="lib-summary">
                    {l.user ? `${l.user.fullName} · ${l.user.role.toLowerCase()}` : "System"}
                    {l.details ? ` · ${l.details}` : ""}
                  </span>
                </div>
                <time className="log-time" dateTime={l.createdAt.toISOString()}>{fmtTime(l.createdAt)}</time>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {pages > 1 && (
        <nav className="pager span-12" aria-label="Pages">
          {page > 1 ? <Link href={href({ page: page - 1 })} className="btn btn-small btn-outline">Newer</Link> : <span />}
          <span className="small muted">Page {page} of {pages}</span>
          {page < pages ? <Link href={href({ page: page + 1 })} className="btn btn-small btn-outline">Older</Link> : <span />}
        </nav>
      )}
    </div>
  );
}
