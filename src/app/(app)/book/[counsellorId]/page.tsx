import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { TIME_ZONE, fmtTime } from "@/lib/format";
import { CANCEL_NOTICE_HOURS, MAX_DAYS_AHEAD, bookableDates, dayRange, generateSlots, weekdayOf } from "@/lib/slots";
import { Avatar } from "@/components/chat/Avatar";
import { CalendarArt, EmptyState, Watermark } from "@/components/Illustrations";
import { CalendarCheckIcon, ClockIcon, MapPinIcon } from "@/components/chat/Icons";
import { PageHero } from "@/components/PageHero";
import { BookingForm } from "./BookingForm";

function chip(dateKey: string) {
  const d = new Date(`${dateKey}T12:00:00Z`);
  const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, ...o }).format(d);
  return { weekday: f({ weekday: "short" }), day: f({ day: "numeric" }), month: f({ month: "short" }) };
}

export default async function BookPage({
  params,
  searchParams,
}: {
  params: Promise<{ counsellorId: string }>;
  searchParams: Promise<{ date?: string }>;
}) {
  const { counsellorId } = await params;
  const { date } = await searchParams;
  const student = await requireUser(["STUDENT"]);

  const counsellor = await prisma.user.findFirst({
    where: { id: counsellorId, role: "COUNSELLOR", isActive: true },
    include: { counsellorProfile: true, availability: true },
  });
  if (!counsellor) notFound();

  const workingDays = new Set(counsellor.availability.map((a) => a.weekday));
  const dates = bookableDates().filter((d) => workingDays.has(weekdayOf(d)));
  // Work out free times for every bookable day in one query, so the strip can
  // mark full days and the page can open on the first day that has a free time.
  const taken = dates.length
    ? await prisma.appointment.findMany({
        where: {
          status: "SCHEDULED",
          startsAt: { gte: dayRange(dates[0]).gte, lt: dayRange(dates[dates.length - 1]).lt },
          OR: [{ counsellorId }, { studentId: student.id }],
        },
        select: { startsAt: true },
      })
    : [];
  const awayDays = dates.length
    ? new Set(
        (await prisma.timeOff.findMany({ where: { counsellorId, day: { gte: dates[0], lte: dates[dates.length - 1] } }, select: { day: true } })).map((t) => t.day),
      )
    : new Set<string>();
  const freeByDay = new Map<string, Date[]>();
  for (const d of dates) {
    if (awayDays.has(d)) {
      freeByDay.set(d, []);
      continue;
    }
    const range = dayRange(d);
    const window = counsellor.availability.find((a) => a.weekday === weekdayOf(d));
    const takenThatDay = taken.map((t) => t.startsAt).filter((t) => t >= range.gte && t < range.lt);
    freeByDay.set(d, generateSlots(d, window, takenThatDay));
  }
  const firstOpen = dates.find((d) => (freeByDay.get(d)?.length ?? 0) > 0);
  const selected = date && dates.includes(date) ? date : firstOpen ?? dates[0];
  const slots = selected
    ? (freeByDay.get(selected) ?? []).map((s) => ({ value: s.toISOString(), label: fmtTime(s) }))
    : [];

  const p = counsellor.counsellorProfile;
  const types = [
    (p?.offersInPerson ?? true) && { value: "IN_PERSON", label: "In person" },
    (p?.offersVideo ?? true) && { value: "VIDEO", label: "Video call" },
    (p?.offersPhone ?? true) && { value: "PHONE", label: "Phone call" },
  ].filter((t): t is { value: string; label: string } => Boolean(t));

  return (
    <div className="stack">
      <PageHero
        back={{ href: "/counsellors", label: "All counsellors" }}
        eyebrow="Three quick steps"
        icon={<CalendarCheckIcon size={15} />}
        title="Book a session"
        text={`Sessions last 1 hour. You can book up to ${MAX_DAYS_AHEAD} days ahead and cancel up to ${CANCEL_NOTICE_HOURS} hours before.`}
        art="calendar"
      />

      <section className="card">
        <Watermark corner="br" size={180} />
        <div className="counsellor-top">
          <Avatar name={counsellor.fullName} seed={counsellor.id} />
          <div>
            <h2 style={{ margin: 0 }}>{counsellor.fullName}</h2>
            <div className="meta-row">
              {p?.specialization && <span>{p.specialization}</span>}
              {p && p.yearsExperience > 0 && <span><ClockIcon size={14} /> {p.yearsExperience} years</span>}
              {p?.officeLocation && <span><MapPinIcon size={14} /> {p.officeLocation}</span>}
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <h2><span className="step-num">1</span>Choose a day</h2>
        {dates.length === 0 ? (
          <EmptyState art="calendar" title="No working hours set" text="This counsellor hasn't set any hours yet. Try another counsellor, or send them a message." />
        ) : (
          <div className="date-strip">
            {dates.map((d) => {
              const c = chip(d);
              const away = awayDays.has(d);
              const full = (freeByDay.get(d)?.length ?? 0) === 0;
              return (
                <Link
                  key={d}
                  href={`/book/${counsellorId}?date=${d}`}
                  className={`date-chip${d === selected ? " active" : ""}${full ? " full" : ""}`}
                  aria-current={d === selected ? "date" : undefined}
                  aria-label={`${c.weekday} ${c.day} ${c.month}${away ? ", counsellor away" : full ? ", fully booked" : ""}`}
                  scroll={false}
                >
                  <small>{c.weekday}</small>
                  <strong>{c.day}</strong>
                  <small>{away ? "Away" : full ? "Full" : c.month}</small>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {selected && <BookingForm key={selected} counsellorId={counsellorId} slots={slots} types={types} />}
    </div>
  );
}
