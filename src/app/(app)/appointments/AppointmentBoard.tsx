import Link from "next/link";
import { SESSION_TYPE_LABEL, fmtDateTime } from "@/lib/format";
import type { ReactNode } from "react";
import { AlertIcon, ClockIcon, LinkIcon, MapPinIcon, PhoneIcon, PlusIcon, VideoIcon } from "@/components/chat/Icons";

const TYPE_ICON: Record<string, ReactNode> = { IN_PERSON: <MapPinIcon size={14} />, VIDEO: <VideoIcon size={14} />, PHONE: <PhoneIcon size={14} /> };

export type BoardAppointment = {
  id: string;
  startsAt: Date;
  sessionType: string;
  status: string;
  reason: string;
  meetingLink: string | null;
  student: { fullName: string; studentNumber: string | null };
};

const COLUMNS = [
  { status: "SCHEDULED", title: "Scheduled", dot: "dot-scheduled" },
  { status: "COMPLETED", title: "Completed", dot: "dot-completed" },
  { status: "NO_SHOW", title: "No-show", dot: "dot-noshow" },
  { status: "CANCELLED", title: "Cancelled", dot: "dot-cancelled" },
];

/** Kanban view of a counsellor's sessions, in the style of the Helix "Todos" board. */
export function AppointmentBoard({ appointments, now }: { appointments: BoardAppointment[]; now: Date }) {
  return (
    <div className="board">
      {COLUMNS.map((col) => {
        const cards = appointments
          .filter((a) => a.status === col.status)
          .sort((a, b) =>
            col.status === "SCHEDULED"
              ? a.startsAt.getTime() - b.startsAt.getTime()
              : b.startsAt.getTime() - a.startsAt.getTime(),
          );
        return (
          <section key={col.status} className="board-col" aria-label={col.title}>
            <header className="board-col-head">
              <span className={`board-dot ${col.dot}`} aria-hidden />
              <strong>{col.title}</strong>
              <span className="muted">{cards.length}</span>
              {col.status === "SCHEDULED" && (
                <Link href="/availability" className="board-add" title="Set your hours" aria-label="Set your hours">
                  <PlusIcon size={16} />
                </Link>
              )}
            </header>
            <div className="board-cards">
              {cards.length === 0 && <p className="board-empty">Nothing here</p>}
              {cards.map((a) => {
                const needsUpdate = a.status === "SCHEDULED" && a.startsAt < now;
                const done = a.status !== "SCHEDULED";
                return (
                  <Link
                    key={a.id}
                    href={`/appointments/${a.id}`}
                    className={`board-card${needsUpdate ? " board-card-alert" : ""}${done ? " board-card-done" : ""}`}
                  >
                    <div className="board-card-top">
                      <span className="board-ref">
                        {TYPE_ICON[a.sessionType]} {SESSION_TYPE_LABEL[a.sessionType]}
                      </span>
                      {needsUpdate && <span className="board-flag" title="Needs an update"><AlertIcon size={16} /></span>}
                    </div>
                    <div className="board-title">{a.student.fullName}</div>
                    {a.reason && <div className="board-reason">{a.reason}</div>}
                    <div className={`board-when${needsUpdate ? " overdue" : ""}`}>
                      <ClockIcon size={13} /> {fmtDateTime(a.startsAt)}
                      {needsUpdate && " · mark as completed or no-show"}
                    </div>
                    <div className="board-foot">
                      <span>{a.student.studentNumber ?? "Student"}</span>
                      {a.meetingLink && a.status === "SCHEDULED" && <span className="badge badge-primary"><LinkIcon size={12} /> Link ready</span>}
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
