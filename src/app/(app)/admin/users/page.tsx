import type { Prisma, Role } from "@prisma/client";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fmtDate } from "@/lib/format";
import { PageHero } from "@/components/PageHero";
import { Avatar } from "@/components/chat/Avatar";
import { EmptyState } from "@/components/Illustrations";

import { SearchIcon, UsersIcon } from "@/components/chat/Icons";
import { AddCounsellorForm } from "./AddCounsellorForm";
import { UserActions } from "./UserActions";
import { Kpi } from "@/components/Kpi";

const ROLES: Role[] = ["STUDENT", "COUNSELLOR", "ADMIN"];
const ROLE_LABEL: Record<Role, string> = { STUDENT: "Students", COUNSELLOR: "Counsellors", ADMIN: "Admins" };
const PAGE = 50;

export default async function AdminUsers({
  searchParams,
}: {
  searchParams: Promise<{ role?: string; status?: string; q?: string; page?: string }>;
}) {
  const admin = await requireUser(["ADMIN"]);
  const sp = await searchParams;
  const activeRole = ROLES.find((r) => r === sp.role);
  const status = sp.status === "active" || sp.status === "inactive" || sp.status === "pending" ? sp.status : undefined;
  const q = (sp.q ?? "").trim().slice(0, 80);
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);

  const where: Prisma.UserWhereInput = {
    ...(activeRole ? { role: activeRole } : {}),
    ...(status === "pending" ? { passwordHash: "" } : status ? { isActive: status === "active" } : {}),
    ...(q
      ? {
          OR: [
            { fullName: { contains: q, mode: "insensitive" } },
            { email: { contains: q, mode: "insensitive" } },
            { studentNumber: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [users, matching, byRole, inactive, upcoming, pending] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: [{ role: "asc" }, { fullName: "asc" }],
      include: { counsellorProfile: true, _count: { select: { counsellorAppointments: true } } },
      skip: (page - 1) * PAGE,
      take: PAGE,
    }),
    prisma.user.count({ where }),
    prisma.user.groupBy({ by: ["role"], _count: { _all: true } }),
    prisma.user.count({ where: { isActive: false } }),
    prisma.appointment.groupBy({
      by: ["counsellorId"],
      where: { status: "SCHEDULED", startsAt: { gte: new Date() } },
      _count: { _all: true },
    }),
    prisma.user.count({ where: { passwordHash: "" } }),
  ]);
  const count = (r: string) => byRole.find((c) => c.role === r)?._count._all ?? 0;
  const total = byRole.reduce((n, c) => n + c._count._all, 0);
  const upcomingFor = (id: string) => upcoming.find((u) => u.counsellorId === id)?._count._all ?? 0;
  const pages = Math.max(1, Math.ceil(matching / PAGE));

  const href = (over: Partial<{ role: string; status: string; q: string; page: number }>) => {
    const next = { role: activeRole ?? "", status: status ?? "", q, page: 1, ...over };
    const p = new URLSearchParams();
    if (next.role) p.set("role", next.role);
    if (next.status) p.set("status", next.status);
    if (next.q) p.set("q", next.q);
    if (next.page > 1) p.set("page", String(next.page));
    const s = p.toString();
    return `/admin/users${s ? `?${s}` : ""}`;
  };

  return (
    <div className="bento">
      <div className="span-12">
        <PageHero
          eyebrow="Administration"
          icon={<UsersIcon size={15} />}
          title="Users & counsellors"
          text="Find any account, add counsellors, reset passwords and deactivate accounts. Deactivated users are signed out and can't log in; nothing is deleted."
          art="figure"
          actions={
            <Link href="/admin/users/import" className="btn">
              <UsersIcon size={16} /> Import students
            </Link>
          }
        />
      </div>

      <Kpi className="span-3" tone={1} icon="users" art="group" value={count("STUDENT")} label="Students" href={href({ role: "STUDENT" })} active={activeRole === "STUDENT"} />
      <Kpi className="span-3" tone={2} icon="find" art="idcard" value={count("COUNSELLOR")} label="Counsellors" href={href({ role: "COUNSELLOR" })} active={activeRole === "COUNSELLOR"} />
      <Kpi className="span-3" tone={3} icon="clock" art="notebook" value={pending} label="Imported, not activated yet" href={href({ status: "pending" })} active={status === "pending"} />
      <Kpi className="span-3" tone={4} icon="lock" art="lock" value={inactive} label="Deactivated accounts" href={href({ status: "inactive" })} active={status === "inactive"} />

      <div className="span-4 bento-start">
        <AddCounsellorForm />
      </div>

      <section className="tile span-8 library">
        <div className="library-head">
          <h2 className="tile-title">
            Accounts <span className="muted small">{matching === total ? `${total} people` : `${matching} of ${total}`}</span>
          </h2>
          <form className="library-search" role="search" action="/admin/users">
            <SearchIcon />
            <label htmlFor="u-q" className="sr-only">Search accounts</label>
            <input id="u-q" name="q" type="search" defaultValue={q} placeholder="Name, email or student ID" />
            {activeRole && <input type="hidden" name="role" value={activeRole} />}
            {status && <input type="hidden" name="status" value={status} />}
          </form>
        </div>
        <div className="library-filters">
          <nav className="pill-row" aria-label="Filter by role">
            <Link href={href({ role: "" })} className={`pill${!activeRole ? " active" : ""}`}>Everyone <b>{total}</b></Link>
            {ROLES.map((r) => (
              <Link key={r} href={href({ role: r })} className={`pill${activeRole === r ? " active" : ""}`}>
                {ROLE_LABEL[r]} <b>{count(r)}</b>
              </Link>
            ))}
          </nav>
          <nav className="pill-row" aria-label="Filter by status">
            <Link href={href({ status: "" })} className={`pill pill-soft${!status ? " active" : ""}`}>Any status</Link>
            <Link href={href({ status: "active" })} className={`pill pill-soft${status === "active" ? " active" : ""}`}>Active</Link>
            <Link href={href({ status: "pending" })} className={`pill pill-soft${status === "pending" ? " active" : ""}`}>Not activated</Link>
            <Link href={href({ status: "inactive" })} className={`pill pill-soft${status === "inactive" ? " active" : ""}`}>Deactivated</Link>
          </nav>
        </div>

        {users.length === 0 ? (
          <EmptyState art="calm" title="No one matches" text="Check the spelling, or search by email or student ID.">
            <Link href="/admin/users" className="btn btn-outline">Clear search</Link>
          </EmptyState>
        ) : (
          <ul className="lib-list">
            {users.map((u) => {
              const isMe = u.id === admin.id;
              const meta = [
                u.email,
                u.role === "STUDENT" && u.studentNumber ? `ID ${u.studentNumber}` : "",
                u.role === "COUNSELLOR" ? u.counsellorProfile?.specialization || "No focus set" : "",
                u.role === "COUNSELLOR" ? `${u._count.counsellorAppointments} bookings` : "",
                `joined ${fmtDate(u.createdAt)}`,
              ].filter(Boolean);
              return (
                <li key={u.id} className={`user-row${u.isActive ? "" : " is-inactive"}`}>
                  <Avatar name={u.fullName} seed={u.id} size="md" />
                  <div className="lib-main">
                    <span className="lib-title">{u.fullName}{isMe && <span className="muted small"> (you)</span>}</span>
                    <span className="lib-summary">{meta.join(" · ")}</span>
                    <div className="lib-meta">
                      <span className={`badge ${u.role === "COUNSELLOR" ? "badge-primary" : u.role === "ADMIN" ? "badge-dark" : ""}`}>{u.role.toLowerCase()}</span>
                      {u.isActive ? <span className="badge badge-completed">Active</span> : <span className="badge badge-cancelled">Deactivated</span>}
                      {!u.passwordHash && <span className="badge badge-pending">Not activated</span>}
                      {u.mustChangePassword && <span className="badge badge-draft">Temporary password</span>}
                      {u.role === "COUNSELLOR" && upcomingFor(u.id) > 0 && <span>{upcomingFor(u.id)} upcoming</span>}
                    </div>
                  </div>
                  {isMe ? (
                    <div className="user-actions"><Link href="/account" className="btn btn-small btn-ghost">Your account</Link></div>
                  ) : (
                    <UserActions id={u.id} name={u.fullName} role={u.role} isActive={u.isActive} upcoming={upcomingFor(u.id)} />
                  )}
                </li>
              );
            })}
          </ul>
        )}

        {pages > 1 && (
          <nav className="pager" aria-label="Pages">
            {page > 1 ? <Link href={href({ page: page - 1 })} className="btn btn-small btn-outline">Previous</Link> : <span />}
            <span className="small muted">Page {page} of {pages}</span>
            {page < pages ? <Link href={href({ page: page + 1 })} className="btn btn-small btn-outline">Next</Link> : <span />}
          </nav>
        )}
      </section>
    </div>
  );
}
