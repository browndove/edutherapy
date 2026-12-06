import Link from "next/link";
import { SESSION_TYPE_LABEL, STATUS_LABEL, TIME_ZONE, fmtTime } from "@/lib/format";
import { toDayKeyAccra } from "@/lib/chat-format";
import { Avatar } from "@/components/chat/Avatar";
import { GlassIcon, type GlassName } from "@/components/GlassIcon";
import { EmptyState, PlantArt, Watermark } from "@/components/Illustrations";
import { ArrowLeftIcon, ArrowRightIcon, ChevronRightIcon, ClockIcon, FileIcon, VideoIcon } from "@/components/chat/Icons";

export type ScheduleAppointment = {
  id: string;
  startsAt: Date;
  sessionType: string;
  status: string;
  reason: string;
  meetingLink: string | null;
  other: { id: string; fullName: string };
};

const DAY = 86400000;
const TYPE_ICON: Record<string, GlassName> = { IN_PERSON: "pin", VIDEO: "video", PHONE: "phone" };
const fmt = (d: Date, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, ...o }).format(d);
const keyToDate = (key: string) => new Date(`${key}T12:00:00Z`);

/** Monday-first week containing the given day key. */
function weekOf(key: string): string[] {
  const d = keyToDate(key);
  const offset = (d.getUTCDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) => toDayKeyAccra(new Date(d.getTime() + (i - offset) * DAY)));
}

/** All cells for a Monday-first month grid (null = padding). */
function monthGrid(key: string): (string | null)[] {
  const [y, m] = key.split("-").map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1, 12));
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const pad = (first.getUTCDay() + 6) % 7;
  const cells: (string | null)[] = Array(pad).fill(null);
  for (let i = 1; i <= days; i++) cells.push(`${y}-${String(m).padStart(2, "0")}-${String(i).padStart(2, "0")}`);
  while (cells.length % 7) cells.push(null);
  return cells;
}

function shiftMonth(key: string, delta: number): string {
  const [y, m] = key.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1, 12));
  return toDayKeyAccra(d);
}

/**
 * Schedule view: week strip and day timeline on the left, month calendar on the right.
 * Inspired by calm "Schedule" app designs.
 */
export function Schedule({
  appointments,
  selected,
  isStudent,
  now,
  hrefFor,
}: {
  appointments: ScheduleAppointment[];
  selected: string;
  isStudent: boolean;
  now: Date;
  hrefFor: (dayKey: string) => string;
}) {
  const todayKey = toDayKeyAccra(now);
  const week = weekOf(selected);
  const byDay = new Map<string, ScheduleAppointment[]>();
  for (const a of appointments) {
    const k = toDayKeyAccra(a.startsAt);
    byDay.set(k, [...(byDay.get(k) ?? []), a]);
  }
  const dayItems = (byDay.get(selected) ?? []).sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
  const featuredId = dayItems.find((a) => a.status === "SCHEDULED" && a.startsAt >= now)?.id;
  const weekCount = week.reduce((n, k) => n + (byDay.get(k)?.filter((a) => a.status !== "CANCELLED").length ?? 0), 0);
  const selectedDate = keyToDate(selected);

  return (
    <div className="bento">
      <section className="tile span-8 schedule">
        <div className="schedule-head">
          <div>
            <h2 style={{ margin: 0, fontSize: "1.45rem" }}>Schedule</h2>
            <span className="muted small">Plan today. Look after tomorrow.</span>
          </div>
          <div className="row">
            <Link href={hrefFor(toDayKeyAccra(new Date(selectedDate.getTime() - 7 * DAY)))} className="icon-btn liquid" aria-label="Previous week"><ArrowLeftIcon /></Link>
            <Link href={hrefFor(todayKey)} className="btn btn-small btn-ghost liquid">Today</Link>
            <Link href={hrefFor(toDayKeyAccra(new Date(selectedDate.getTime() + 7 * DAY)))} className="icon-btn liquid" aria-label="Next week"><ArrowRightIcon size={18} /></Link>
          </div>
        </div>

        <div className="schedule-month">{fmt(selectedDate, { month: "long", year: "numeric" })}</div>
        <div className="week-strip">
          {week.map((k) => {
            const d = keyToDate(k);
            const count = byDay.get(k)?.filter((a) => a.status !== "CANCELLED").length ?? 0;
            return (
              <Link key={k} href={hrefFor(k)} className={`week-day${k === selected ? " active" : ""}${k === todayKey ? " today" : ""}`}>
                <small>{fmt(d, { weekday: "short" })}</small>
                <strong>{fmt(d, { day: "numeric" })}</strong>
                <i className={count ? "has" : ""} aria-label={count ? `${count} sessions` : undefined} />
              </Link>
            );
          })}
        </div>

        <div className="timeline-day">
          {dayItems.length === 0 ? (
            <EmptyState
              art="calendar"
              title={`Nothing scheduled for ${fmt(selectedDate, { weekday: "long" })}`}
              text={isStudent ? "Pick another day, or book a session with a counsellor." : "A free day. Students can book any hour you have set."}
            >
              {isStudent && <Link href="/counsellors" className="btn btn-small">Book a session</Link>}
            </EmptyState>
          ) : (
            dayItems.map((a) => {
              const featured = a.id === featuredId;
              const faded = a.status === "CANCELLED";
              return (
                <div key={a.id} className="tl-row">
                  <span className="tl-time">{fmtTime(a.startsAt)}</span>
                  <Link href={`/appointments/${a.id}`} className={`tl-card${featured ? " featured" : ""}${faded ? " faded" : ""}`}>
                    <div className="tl-main">
                      <span className="tl-icon"><GlassIcon name={TYPE_ICON[a.sessionType] ?? "calendar"} size={24} /></span>
                      <span className="tl-text">
                        <strong>{isStudent ? `Session with ${a.other.fullName}` : a.other.fullName}</strong>
                        <span>
                          {SESSION_TYPE_LABEL[a.sessionType]} · 1 hour
                          {a.status !== "SCHEDULED" && ` · ${STATUS_LABEL[a.status]}`}
                        </span>
                      </span>
                      <Avatar name={a.other.fullName} seed={a.other.id} size="sm" />
                      <ChevronRightIcon size={18} className="tl-chevron" />
                    </div>
                    {featured && (
                      <div className="tl-note">
                        <span className="eyebrow" style={{ color: "var(--forest-2)" }}><ClockIcon size={13} /> Up next</span>
                        <p>{a.reason ? a.reason : isStudent ? "No topic added. You can bring whatever is on your mind." : "The student didn't add a topic."}</p>
                        {a.meetingLink && <span className="tl-join"><VideoIcon size={14} /> Video link ready</span>}
                      </div>
                    )}
                  </Link>
                </div>
              );
            })
          )}
        </div>
      </section>

      <div className="span-4 bento-start" style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>
        <section className="tile month-tile">
          <div className="spread">
            <strong>{fmt(selectedDate, { month: "long", year: "numeric" })}</strong>
            <div className="row" style={{ gap: "0.3rem" }}>
              <Link href={hrefFor(shiftMonth(selected, -1))} className="icon-btn liquid" aria-label="Previous month"><ArrowLeftIcon size={16} /></Link>
              <Link href={hrefFor(shiftMonth(selected, 1))} className="icon-btn liquid" aria-label="Next month"><ArrowRightIcon size={16} /></Link>
            </div>
          </div>
          <div className="month-grid">
            {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <span key={i} className="month-dow">{d}</span>)}
            {monthGrid(selected).map((k, i) => {
              if (!k) return <span key={`p${i}`} />;
              const items = byDay.get(k)?.filter((a) => a.status !== "CANCELLED") ?? [];
              const done = items.length > 0 && items.every((a) => a.status !== "SCHEDULED");
              const cls = ["month-day", k === selected ? "selected" : "", k === todayKey ? "today" : "", items.length ? (done ? "past" : "booked") : ""].filter(Boolean).join(" ");
              return (
                <Link key={k} href={hrefFor(k)} className={cls} aria-label={`${k}${items.length ? `, ${items.length} sessions` : ""}`}>
                  {Number(k.slice(8))}
                </Link>
              );
            })}
          </div>
          <div className="month-legend">
            <span><i className="booked" /> Booked</span>
            <span><i className="past" /> Done</span>
            <span><i className="today" /> Today</span>
          </div>
        </section>

        <section className="tile tile-forest has-art">
          <PlantArt className="tile-art" />
          <Watermark corner="tr" size={150} />
          <span className="eyebrow" style={{ color: "rgba(255,255,255,0.8)" }}><FileIcon size={14} /> This week</span>
          <span className="big-number">{weekCount}</span>
          <span className="small">session{weekCount === 1 ? "" : "s"} between {fmt(keyToDate(week[0]), { day: "numeric", month: "short" })} and {fmt(keyToDate(week[6]), { day: "numeric", month: "short" })}</span>
          <div className="tile-foot">
            {isStudent ? (
              <Link href="/counsellors" className="btn btn-light btn-small">Book a session</Link>
            ) : (
              <Link href="/availability" className="btn btn-light btn-small">Set your hours</Link>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
