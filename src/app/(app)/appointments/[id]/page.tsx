import Link from "next/link";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { SESSION_TYPE_LABEL, fmtDateTime, timeAgo } from "@/lib/format";
import { cancelAppointment, setAppointmentStatus, setMeetingLink } from "@/actions/booking";
import { addSessionNote } from "@/actions/counsellor";
import { startConversation, startConversationWithStudent } from "@/actions/messages";
import { ConfirmButton } from "@/components/ConfirmButton";
import { NoteItem } from "./NoteItem";
import { StatusBadge } from "@/components/StatusBadge";
import { SubmitButton } from "@/components/SubmitButton";
import { PageHero } from "@/components/PageHero";
import { Avatar } from "@/components/chat/Avatar";
import { CalendarArt, EmptyState, MugArt } from "@/components/Illustrations";
import {
  AlertIcon,
  CalendarCheckIcon,
  ChatIcon,
  CheckIcon,
  ClockIcon,
  FileIcon,
  LinkIcon,
  LockIcon,
  MapPinIcon,
  PhoneIcon,
  UserIcon,
  VideoIcon,
} from "@/components/chat/Icons";

const TYPE_ICON: Record<string, ReactNode> = { IN_PERSON: <MapPinIcon size={15} />, VIDEO: <VideoIcon size={15} />, PHONE: <PhoneIcon size={15} /> };

export default async function AppointmentDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  const user = await requireUser();

  const appt = await prisma.appointment.findUnique({
    where: { id },
    include: {
      student: { select: { id: true, fullName: true, email: true, studentNumber: true } },
      counsellor: { select: { id: true, fullName: true, counsellorProfile: { select: { officeLocation: true } } } },
    },
  });
  if (!appt) notFound();

  const isStudent = appt.studentId === user.id;
  const isCounsellor = appt.counsellorId === user.id;
  const isAdmin = user.role === "ADMIN";
  if (!isStudent && !isCounsellor && !isAdmin) notFound();

  // Session notes are confidential to the counsellor. Admins and students never load them.
  const notes = isCounsellor
    ? await prisma.sessionNote.findMany({ where: { appointmentId: id, authorId: user.id }, orderBy: { createdAt: "desc" } })
    : [];
  // The counsellor's other sessions with this student, with their own notes, so they can prepare.
  const history = isCounsellor
    ? await prisma.appointment.findMany({
        where: { counsellorId: user.id, studentId: appt.studentId, id: { not: id } },
        orderBy: { startsAt: "desc" },
        take: 12,
        include: { notes: { where: { authorId: user.id }, orderBy: { createdAt: "desc" } } },
      })
    : [];
  const scheduled = appt.status === "SCHEDULED";
  const other = isStudent ? appt.counsellor : appt.student;

  return (
    <div className="bento">
      <div className="span-12">
        <PageHero
          tone="forest"
          back={{ href: isAdmin ? "/admin/appointments" : "/appointments", label: "Back to appointments" }}
          eyebrow={SESSION_TYPE_LABEL[appt.sessionType]}
          icon={TYPE_ICON[appt.sessionType]}
          title={fmtDateTime(appt.startsAt)}
          text={<>Session with {isStudent ? appt.counsellor.fullName : appt.student.fullName} · 1 hour · <StatusBadge status={appt.status} /></>}
          art="calendar"
        />
      </div>

      <section className="tile span-5">
        <h2 className="tile-title"><span className="icon-circle"><UserIcon size={18} /></span> Details</h2>
        <div className="person-row">
          <Avatar name={other.fullName} seed={other.id} size="md" />
          <span className="grow">
            <strong>{other.fullName}</strong>
            <span>{isStudent ? "Your counsellor" : `Student${appt.student.studentNumber ? ` · ${appt.student.studentNumber}` : ""}`}</span>
          </span>
        </div>
        <dl className="kv">
          <dt><ClockIcon size={14} /> When</dt>
          <dd>{fmtDateTime(appt.startsAt)}</dd>
          <dt>{TYPE_ICON[appt.sessionType]} Type</dt>
          <dd>{SESSION_TYPE_LABEL[appt.sessionType]}</dd>
          {appt.sessionType === "IN_PERSON" && (
            <>
              <dt><MapPinIcon size={14} /> Where</dt>
              <dd>{appt.counsellor.counsellorProfile?.officeLocation || "ATU Counselling Unit"}</dd>
            </>
          )}
          {appt.sessionType === "VIDEO" && (
            <>
              <dt><LinkIcon size={14} /> Link</dt>
              <dd>{appt.meetingLink ? <a href={appt.meetingLink} target="_blank" rel="noreferrer">{appt.meetingLink}</a> : <span className="muted">Not added yet</span>}</dd>
            </>
          )}
          {(isCounsellor || isStudent) && (
            <>
              <dt><FileIcon size={14} /> Reason</dt>
              <dd>{appt.reason || <span className="muted">None given</span>}</dd>
            </>
          )}
        </dl>
        <div className="tile-foot">
          {isStudent && (
            <form action={startConversation}>
              <input type="hidden" name="counsellorId" value={appt.counsellorId} />
              <button type="submit" className="btn btn-small btn-outline"><ChatIcon size={15} /> Message counsellor</button>
            </form>
          )}
          {isStudent && appt.meetingLink && scheduled && (
            <a href={appt.meetingLink} target="_blank" rel="noreferrer" className="btn btn-small"><VideoIcon size={15} /> Join call</a>
          )}
          {isCounsellor && (
            <form action={startConversationWithStudent}>
              <input type="hidden" name="studentId" value={appt.studentId} />
              <button type="submit" className="btn btn-small btn-outline"><ChatIcon size={15} /> Message {appt.student.fullName.split(" ")[0]}</button>
            </form>
          )}
          {scheduled && (
            <ConfirmButton
              action={cancelAppointment}
              fields={{ id: appt.id }}
              label="Cancel session"
              buttonClass="btn btn-small btn-danger"
              question={isStudent ? "Cancel this session? You can book again any time." : `Cancel this session? ${appt.student.fullName.split(" ")[0]} will see it as cancelled.`}
              confirmLabel="Yes, cancel"
              pendingText="Cancelling..."
            />
          )}
        </div>
      </section>

      {isCounsellor ? (
        <section className="tile tile-mint has-art span-7">
          <CalendarArt className="tile-art lg" />
          <h2 className="tile-title"><span className="icon-circle" style={{ background: "#fff" }}><CalendarCheckIcon size={18} /></span> Manage session</h2>
          {scheduled ? (
            <div className="row">
              <form action={setAppointmentStatus}>
                <input type="hidden" name="id" value={appt.id} />
                <input type="hidden" name="status" value="COMPLETED" />
                <button type="submit" className="btn btn-small"><CheckIcon size={15} /> Mark completed</button>
              </form>
              <form action={setAppointmentStatus}>
                <input type="hidden" name="id" value={appt.id} />
                <input type="hidden" name="status" value="NO_SHOW" />
                <button type="submit" className="btn btn-small btn-outline">Mark no-show</button>
              </form>
            </div>
          ) : (
            <p className="small muted" style={{ margin: 0 }}>This session is {appt.status === "NO_SHOW" ? "marked as a no-show" : appt.status.toLowerCase()}.</p>
          )}
          {appt.sessionType === "VIDEO" && (
            <form action={setMeetingLink}>
              <input type="hidden" name="id" value={appt.id} />
              <label htmlFor="meetingLink">Video meeting link</label>
              <div className="row">
                <input id="meetingLink" name="meetingLink" type="url" placeholder="https://meet.google.com/..." defaultValue={appt.meetingLink ?? ""} style={{ flex: 1, background: "#fff" }} />
                <SubmitButton className="btn btn-small" pendingText="Saving...">Save link</SubmitButton>
              </div>
              {error === "link" && <p className="form-error" style={{ marginTop: "0.5rem" }}><AlertIcon /> Please enter a full link starting with https://</p>}
            </form>
          )}
          {scheduled && (
            <ul className="prep-list">
              <li><CheckIcon size={14} /> Look over your earlier notes below</li>
              {appt.sessionType === "VIDEO" && <li><CheckIcon size={14} /> Check the video link opens before the session</li>}
              {appt.sessionType === "IN_PERSON" && <li><CheckIcon size={14} /> Make sure the room is free and private</li>}
              {appt.sessionType === "PHONE" && <li><CheckIcon size={14} /> Have the student&apos;s number ready from the Counselling Unit</li>}
              <li><CheckIcon size={14} /> Mark the session completed or a no-show afterwards</li>
            </ul>
          )}
        </section>
      ) : (
        <section className="tile tile-sand has-art span-7">
          <MugArt className="tile-art lg" />
          <h2 className="tile-title"><span className="icon-circle sand" style={{ background: "#fff" }}><LockIcon size={18} /></span> Before your session</h2>
          <p className="small muted" style={{ margin: 0 }}>
            {isAdmin
              ? "Administrators can see booking details only. Session notes are private to the counsellor."
              : "Find a quiet, private place if your session is online. You can message your counsellor beforehand, and cancel online up to 24 hours before."}
          </p>
        </section>
      )}

      {isCounsellor && (
        <section className="tile span-12">
          <h2 className="tile-title"><span className="icon-circle"><FileIcon size={18} /></span> Private session notes</h2>
          <p className="muted small" style={{ margin: 0, display: "flex", gap: "0.4rem", alignItems: "center" }}>
            <LockIcon size={14} /> Only you can see these notes. Students and administrators cannot.
          </p>
          <div className="bento">
            <form action={addSessionNote} className="span-5" style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
              <input type="hidden" name="appointmentId" value={appt.id} />
              <textarea name="content" maxLength={5000} placeholder="Add a note about this session" required style={{ minHeight: 150 }} />
              <div><SubmitButton pendingText="Saving...">Add note</SubmitButton></div>
            </form>
            <div className="span-7">
              {notes.length === 0 ? (
                <EmptyState art="reading" title="No notes yet" text="Notes you add appear here, newest first." />
              ) : (
                <ul className="timeline">
                  {notes.map((n) => (
                    <li key={n.id}>
                      <NoteItem id={n.id} content={n.content} when={timeAgo(n.createdAt)} edited={n.editedAt ? timeAgo(n.editedAt) : undefined} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      )}

      {isCounsellor && (
        <section className="tile span-12">
          <h2 className="tile-title">
            <span className="icon-circle"><ClockIcon size={18} /></span> Other sessions with {appt.student.fullName.split(" ")[0]}
            <span className="muted small" style={{ fontWeight: 500 }}>{history.length ? `${history.length} shown` : ""}</span>
          </h2>
          {history.length === 0 ? (
            <p className="small muted" style={{ margin: 0 }}>This is your first session with {appt.student.fullName.split(" ")[0]}.</p>
          ) : (
            <ul className="history-list">
              {history.map((h) => (
                <li key={h.id}>
                  <div className="history-head">
                    <Link href={`/appointments/${h.id}`} className="history-date">{fmtDateTime(h.startsAt)}</Link>
                    <span className="muted small">{SESSION_TYPE_LABEL[h.sessionType]}</span>
                    <StatusBadge status={h.status} />
                  </div>
                  {h.notes.length > 0 ? (
                    <details className="history-notes">
                      <summary>{h.notes.length} note{h.notes.length === 1 ? "" : "s"}</summary>
                      {h.notes.map((n) => (
                        <p key={n.id} className="note-body">{n.content}</p>
                      ))}
                    </details>
                  ) : (
                    <span className="small muted">No notes</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
