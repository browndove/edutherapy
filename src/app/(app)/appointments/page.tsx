import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { SESSION_TYPE_LABEL, fmtDateTime } from "@/lib/format";
import { CANCEL_NOTICE_HOURS } from "@/lib/slots";
import { cancelAppointment } from "@/actions/booking";
import { StatusBadge } from "@/components/StatusBadge";
import { BoardIcon, CalendarCheckIcon, CalendarIcon, ListIcon } from "@/components/chat/Icons";
import { toDayKeyAccra } from "@/lib/chat-format";
import { Schedule, type ScheduleAppointment } from "./Schedule";
import { EmptyState, Watermark } from "@/components/Illustrations";
import { PageHero } from "@/components/PageHero";
import { AppointmentBoard } from "./AppointmentBoard";

export default async function AppointmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ booked?: string; error?: string; view?: string; day?: string }>;
}) {
  const user = await requireUser();
  if (user.role === "ADMIN") redirect("/admin/appointments");
  const { booked, error, view: viewParam, day } = await searchParams;
  const isStudent = user.role === "STUDENT";
  // Schedule is the default view; counsellors can also switch to Board or List.
  const view = viewParam === "list" ? "list" : viewParam === "board" && !isStudent ? "board" : "schedule";
  const showBoard = view === "board";
  const now = new Date();

  if (view === "schedule") {
    const selected = day && /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : toDayKeyAccra(now);
    const [y, m] = selected.split("-").map(Number);
    // Fetch the selected month plus a week either side (the week strip can cross months).
    const from = new Date(Date.UTC(y, m - 1, 1) - 7 * 86400000);
    const to = new Date(Date.UTC(y, m, 1) + 7 * 86400000);
    const rows = await prisma.appointment.findMany({
      where: { ...(isStudent ? { studentId: user.id } : { counsellorId: user.id }), startsAt: { gte: from, lt: to } },
      include: { student: { select: { id: true, fullName: true } }, counsellor: { select: { id: true, fullName: true } } },
      orderBy: { startsAt: "asc" },
    });
    const items: ScheduleAppointment[] = rows.map((a) => ({
      id: a.id,
      startsAt: a.startsAt,
      sessionType: a.sessionType,
      status: a.status,
      reason: a.reason,
      meetingLink: a.meetingLink,
      other: isStudent ? a.counsellor : a.student,
    }));
    return (
      <div className="stack">
        <PageHero
          eyebrow="Your sessions"
          icon={<CalendarCheckIcon size={15} />}
          title={isStudent ? "My appointments" : "Appointments"}
          text={isStudent ? `Your sessions, day by day. You can cancel up to ${CANCEL_NOTICE_HOURS} hours before a session.` : "Your sessions, day by day. Open a session to add notes or a meeting link."}
          art="path"
          actions={<ViewToggle view="schedule" isStudent={isStudent} />}
        />
        {booked && <p className="form-ok"><CalendarCheckIcon size={18} /> Your session is booked. Your counsellor can see it now.</p>}
        {error === "late-cancel" && <p className="form-error">This session starts in less than {CANCEL_NOTICE_HOURS} hours, so it can&apos;t be cancelled online. Please message your counsellor instead.</p>}
        <Schedule appointments={items} selected={selected} isStudent={isStudent} now={now} hrefFor={(k) => `/appointments?day=${k}`} />
      </div>
    );
  }

  const where = isStudent ? { studentId: user.id } : { counsellorId: user.id };
  const include = {
    student: { select: { fullName: true, studentNumber: true } },
    counsellor: { select: { fullName: true } },
  } as const;
  const [upcoming, past] = await Promise.all([
    prisma.appointment.findMany({
      where: { ...where, status: "SCHEDULED", startsAt: { gte: now } },
      include,
      orderBy: { startsAt: "asc" },
    }),
    prisma.appointment.findMany({
      where: { ...where, OR: [{ startsAt: { lt: now } }, { status: { not: "SCHEDULED" } }] },
      include,
      orderBy: { startsAt: "desc" },
      take: showBoard ? 120 : 40,
    }),
  ]);

  if (showBoard) {
    return (
      <div className="stack">
        <PageHero
          eyebrow="Your sessions"
          icon={<CalendarCheckIcon size={15} />}
          title="Appointments"
          text="Open a card to add private notes or a meeting link, or to mark a session completed."
          art="path"
          actions={<ViewToggle view="board" isStudent={false} />}
        />
        <AppointmentBoard appointments={[...upcoming, ...past]} now={now} />
      </div>
    );
  }

  return (
    <div className="stack">
      <PageHero
        eyebrow="Your sessions"
        icon={<CalendarCheckIcon size={15} />}
        title={isStudent ? "My appointments" : "Appointments"}
        text={isStudent ? `Your booked sessions. You can cancel up to ${CANCEL_NOTICE_HOURS} hours before a session.` : "Open a session to add private notes, a meeting link, or mark it completed."}
        art="path"
        actions={<ViewToggle view="list" isStudent={isStudent} />}
      />

      {booked && <p className="form-ok"><CalendarCheckIcon size={18} /> Your session is booked. Your counsellor can see it now.</p>}
      {error === "late-cancel" && (
        <p className="form-error">
          This session starts in less than {CANCEL_NOTICE_HOURS} hours, so it can&apos;t be cancelled online. Please
          message your counsellor instead.
        </p>
      )}

      <div className="card">
        <h2>Upcoming</h2>
        {isStudent && upcoming.length > 0 ? (
          <div className="bento" style={{ marginTop: "0.6rem" }}>
            {upcoming.map((a) => (
              <div key={a.id} className="tile tile-mint span-6">
                <Watermark corner="br" size={150} />
                <span className="eyebrow">{SESSION_TYPE_LABEL[a.sessionType]}</span>
                <h3 style={{ margin: 0, fontSize: "1.15rem" }}>{fmtDateTime(a.startsAt)}</h3>
                <p className="small muted" style={{ margin: 0 }}>With {a.counsellor.fullName}</p>
                <div className="tile-foot">
                  <Link href={`/appointments/${a.id}`} className="btn btn-small">Details</Link>
                  {a.meetingLink && <a href={a.meetingLink} target="_blank" rel="noreferrer" className="btn btn-small btn-outline">Join call</a>}
                  <form action={cancelAppointment}>
                    <input type="hidden" name="id" value={a.id} />
                    <button type="submit" className="btn btn-small btn-danger">Cancel</button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        ) : upcoming.length === 0 ? (
          <EmptyState art="calendar" title="Nothing booked" text={isStudent ? "When you book a session it will appear here." : "No upcoming sessions."}>
            {isStudent && <Link href="/counsellors" className="btn">Find a counsellor</Link>}
          </EmptyState>
        ) : (
          <AppointmentTable rows={upcoming} isStudent={isStudent} canCancel />
        )}
      </div>

      <div className="card">
        <h2>Past and cancelled</h2>
        {past.length === 0 ? <p className="empty">No history yet.</p> : <AppointmentTable rows={past} isStudent={isStudent} />}
      </div>
    </div>
  );
}

function ViewToggle({ view, isStudent }: { view: "schedule" | "board" | "list"; isStudent: boolean }) {
  return (
    <div className="view-toggle liquid" role="group" aria-label="View">
      <Link href="/appointments" className={view === "schedule" ? "active" : undefined}>
        <CalendarIcon size={16} /> Schedule
      </Link>
      {!isStudent && (
        <Link href="/appointments?view=board" className={view === "board" ? "active" : undefined}>
          <BoardIcon /> Board
        </Link>
      )}
      <Link href="/appointments?view=list" className={view === "list" ? "active" : undefined}>
        <ListIcon size={16} /> List
      </Link>
    </div>
  );
}

type Row = {
  id: string;
  startsAt: Date;
  sessionType: string;
  status: string;
  reason: string;
  meetingLink: string | null;
  student: { fullName: string; studentNumber: string | null };
  counsellor: { fullName: string };
};

function AppointmentTable({ rows, isStudent, canCancel = false }: { rows: Row[]; isStudent: boolean; canCancel?: boolean }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>{isStudent ? "Counsellor" : "Student"}</th>
            <th>Date &amp; time</th>
            <th>Type</th>
            {!isStudent && <th>Reason</th>}
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((a) => (
            <tr key={a.id}>
              <td>
                {isStudent ? a.counsellor.fullName : a.student.fullName}
                {!isStudent && a.student.studentNumber && <div className="muted small">{a.student.studentNumber}</div>}
              </td>
              <td>{fmtDateTime(a.startsAt)}</td>
              <td>
                {SESSION_TYPE_LABEL[a.sessionType]}
                {a.meetingLink && a.status === "SCHEDULED" && (
                  <div className="small">
                    <a href={a.meetingLink} target="_blank" rel="noreferrer">Join link</a>
                  </div>
                )}
              </td>
              {!isStudent && <td className="small">{a.reason || <span className="muted">-</span>}</td>}
              <td><StatusBadge status={a.status} /></td>
              <td>
                <div className="row">
                  <Link href={`/appointments/${a.id}`} className="btn btn-small btn-ghost">Open</Link>
                  {canCancel && a.status === "SCHEDULED" && (
                    <form action={cancelAppointment}>
                      <input type="hidden" name="id" value={a.id} />
                      <button type="submit" className="btn btn-small btn-danger">Cancel</button>
                    </form>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
