import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { SESSION_TYPE_LABEL, STATUS_LABEL, fmtDate, fmtTime } from "@/lib/format";
import { toDayKeyAccra as toDayKey } from "@/lib/chat-format";
import { STATUSES, apptOrder, apptQuery, apptWhere, parseApptFilters } from "@/lib/admin-appointments";
import { cancelAppointment } from "@/actions/booking";
import { PageHero } from "@/components/PageHero";
import { StatusBadge } from "@/components/StatusBadge";
import { Kpi, type KpiArt } from "@/components/Kpi";
import { ConfirmButton } from "@/components/ConfirmButton";
import { Avatar } from "@/components/chat/Avatar";
import { EmptyState } from "@/components/Illustrations";
import type { GlassName } from "@/components/GlassIcon";
import { CalendarIcon, ChevronRightIcon, FileIcon, LockIcon, SearchIcon } from "@/components/chat/Icons";

const TONES = [4, 1, 5, 3] as const;
const STAT_ART: Record<string, KpiArt> = { SCHEDULED: "calendar", COMPLETED: "rosette", CANCELLED: "cancel", NO_SHOW: "chair" };
const STAT_ICON: Record<string, GlassName> = { SCHEDULED: "calendar", COMPLETED: "sprout", CANCELLED: "logout", NO_SHOW: "clock" };
const PAGE = 50;

export default async function AdminAppointments({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireUser(["ADMIN"]);
  const f = parseApptFilters(await searchParams);
  const now = new Date();
  const where = apptWhere(f, now);

  const [appts, matching, byStatus, counsellors] = await Promise.all([
    prisma.appointment.findMany({
      where,
      include: {
        student: { select: { id: true, fullName: true, studentNumber: true } },
        counsellor: { select: { id: true, fullName: true } },
      },
      orderBy: apptOrder(f),
      skip: (f.page - 1) * PAGE,
      take: PAGE,
    }),
    prisma.appointment.count({ where }),
    prisma.appointment.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.user.findMany({ where: { role: "COUNSELLOR" }, select: { id: true, fullName: true, isActive: true }, orderBy: { fullName: "asc" } }),
  ]);
  const count = (s: string) => byStatus.find((b) => b.status === s)?._count._all ?? 0;
  const pages = Math.max(1, Math.ceil(matching / PAGE));
  const today = toDayKey(now);
  const tomorrow = toDayKey(new Date(now.getTime() + 86400000));
  const dayTag = (d: Date) => (toDayKey(d) === today ? "Today" : toDayKey(d) === tomorrow ? "Tomorrow" : "");
  const filtered = Boolean(f.status || f.counsellor || f.q || f.when !== "upcoming");

  return (
    <div className="bento">
      <div className="span-12">
        <PageHero
          eyebrow="Administration"
          icon={<CalendarIcon size={15} />}
          title="All appointments"
          text="Every booking across the service. Reasons and session notes stay private to the student and counsellor."
          art="calendar"
          actions={
            <a href={`/admin/appointments/export${apptQuery(f)}`} className="btn btn-outline" download>
              <FileIcon size={16} /> Download CSV
            </a>
          }
        />
      </div>

      {STATUSES.map((s, i) => (
        <Kpi
          key={s}
          className="span-3"
          tone={TONES[i]}
          icon={STAT_ICON[s] ?? "calendar"}
          art={STAT_ART[s] ?? "calendar"}
          value={count(s)}
          label={`${STATUS_LABEL[s]} · all time`}
          href={`/admin/appointments${apptQuery(f, { status: f.status === s ? undefined : s, when: "all" })}`}
          active={f.status === s}
        />
      ))}

      <section className="tile span-12 library">
        <div className="library-head">
          <h2 className="tile-title">
            Sessions <span className="muted small">{matching} {matching === 1 ? "match" : "matches"}</span>
          </h2>
          <nav className="pill-row" aria-label="Time">
            {(["upcoming", "past", "all"] as const).map((w) => (
              <Link key={w} href={`/admin/appointments${apptQuery(f, { when: w })}`} className={`pill${f.when === w ? " active" : ""}`}>
                {w === "upcoming" ? "Upcoming" : w === "past" ? "Past" : "All time"}
              </Link>
            ))}
          </nav>
        </div>

        <form className="filter-bar" action="/admin/appointments" role="search">
          <input type="hidden" name="when" value={f.when} />
          <div className="field">
            <label htmlFor="f-status">Status</label>
            <select id="f-status" name="status" defaultValue={f.status ?? ""}>
              <option value="">Any status</option>
              {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="f-counsellor">Counsellor</label>
            <select id="f-counsellor" name="counsellor" defaultValue={f.counsellor ?? ""}>
              <option value="">All counsellors</option>
              {counsellors.map((c) => <option key={c.id} value={c.id}>{c.fullName}{c.isActive ? "" : " (deactivated)"}</option>)}
            </select>
          </div>
          <div className="field grow">
            <label htmlFor="f-q">Student</label>
            <div className="input-icon">
              <SearchIcon />
              <input id="f-q" name="q" type="search" defaultValue={f.q} placeholder="Name, email or student ID" />
            </div>
          </div>
          <div className="filter-actions">
            <button type="submit" className="btn">Apply</button>
            {filtered && <Link href="/admin/appointments" className="btn btn-ghost">Reset</Link>}
          </div>
        </form>

        {appts.length === 0 ? (
          <EmptyState
            art="calendar"
            title={f.when === "upcoming" && !filtered ? "No upcoming sessions" : "No sessions match"}
            text={filtered ? "Try a different counsellor, status or time." : "New bookings will appear here."}
          />
        ) : (
          <div className="table-wrap">
            <table className="appt-table">
              <thead>
                <tr><th>When</th><th>Student</th><th>Counsellor</th><th>Type</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr>
              </thead>
              <tbody>
                {appts.map((a) => {
                  const tag = dayTag(a.startsAt);
                  const canCancel = a.status === "SCHEDULED" && a.startsAt > now;
                  const overdue = a.status === "SCHEDULED" && a.startsAt <= now;
                  return (
                    <tr key={a.id} className={overdue ? "is-overdue" : ""}>
                      <td>
                        <strong className="when-date">{fmtDate(a.startsAt)}</strong>
                        <span className="when-time">{fmtTime(a.startsAt)}{tag && <span className="badge badge-primary">{tag}</span>}{overdue && <span className="badge badge-cancelled">Needs update</span>}</span>
                      </td>
                      <td>
                        <span className="cell-person">
                          <Avatar name={a.student.fullName} seed={a.student.id} size="sm" />
                          <span><span>{a.student.fullName}</span>{a.student.studentNumber && <small>{a.student.studentNumber}</small>}</span>
                        </span>
                      </td>
                      <td>
                        <span className="cell-person">
                          <Avatar name={a.counsellor.fullName} seed={a.counsellor.id} size="sm" />
                          <span>{a.counsellor.fullName}</span>
                        </span>
                      </td>
                      <td>{SESSION_TYPE_LABEL[a.sessionType]}</td>
                      <td><StatusBadge status={a.status} /></td>
                      <td className="cell-actions">
                        {canCancel && (
                          <ConfirmButton
                            action={cancelAppointment}
                            fields={{ id: a.id }}
                            label="Cancel"
                            question="Cancel this session?"
                            confirmLabel="Yes, cancel"
                            pendingText="Cancelling..."
                          />
                        )}
                        <Link href={`/appointments/${a.id}`} className="btn btn-small btn-ghost btn-icon" aria-label={`Open session with ${a.student.fullName}`} title="Open">
                          <ChevronRightIcon size={16} />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="pager">
          {f.page > 1 ? <Link href={`/admin/appointments${apptQuery(f, { page: f.page - 1 })}`} className="btn btn-small btn-outline">Previous</Link> : <span />}
          <span className="small muted" style={{ display: "inline-flex", gap: "0.4rem", alignItems: "center" }}>
            <LockIcon size={13} /> {pages > 1 ? `Page ${f.page} of ${pages}` : "Reasons and notes are never shown here."}
          </span>
          {f.page < pages ? <Link href={`/admin/appointments${apptQuery(f, { page: f.page + 1 })}`} className="btn btn-small btn-outline">Next</Link> : <span />}
        </div>
      </section>
    </div>
  );
}
