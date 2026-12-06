import Link from "next/link";
import type { User } from "@prisma/client";
import { prisma } from "@/lib/db";
import { unreadMessageCount } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { SESSION_TYPE_LABEL, TIME_ZONE, fmtTime, timeAgo } from "@/lib/format";
import { greetingFor, toDayKeyAccra } from "@/lib/chat-format";
import { moodByValue } from "@/lib/mood";
import { MoodFace } from "@/components/MoodFace";
import { dayRange, toDateKey } from "@/lib/slots";
import { CRISIS_MESSAGE } from "@/lib/crisis";
import { StatusBadge } from "@/components/StatusBadge";
import { Avatar } from "@/components/chat/Avatar";
import { CalmHills, EmptyState, FlowerArt, LotusArt, MeditatingFigure, MugArt, SunPathArt, Watermark } from "@/components/Illustrations";
import type { ReactNode } from "react";
import { GlassIcon } from "@/components/GlassIcon";
import {
  ArrowRightIcon,
  BookIcon,
  BookmarkIcon,
  CalendarIcon,
  ChatIcon,
  ClipboardIcon,
  LifeBuoyIcon,
  MapPinIcon,
  PhoneIcon,
  PlayIcon,
  ShieldIcon,
  SparkleIcon,
  UserSearchIcon,
  UsersIcon,
  VideoIcon,
  WindIcon,
  LockIcon,
} from "@/components/chat/Icons";
import { Kpi } from "@/components/Kpi";

const TYPE_ICON = { IN_PERSON: <MapPinIcon />, VIDEO: <VideoIcon />, PHONE: <PhoneIcon /> } as const;

function parts(d: Date) {
  const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, ...o }).format(d);
  return { day: f({ day: "2-digit" }), monthYear: f({ month: "long", year: "numeric" }), weekday: f({ weekday: "long" }) };
}

export default async function DashboardPage() {
  const user = await requireUser();
  if (user.role === "COUNSELLOR") return <CounsellorDashboard user={user} />;
  if (user.role === "ADMIN") return <AdminDashboard user={user} />;
  return <StudentDashboard user={user} />;
}

function Hero({ user, line, art = "flower", chips }: { user: User; line: string; art?: "flower" | "figure"; chips?: ReactNode }) {
  return (
    <section className="hero-card" style={{ height: "100%" }}>
      <CalmHills className="hero-hills" />
      <Watermark corner="tr" size={260} />
      <div>
        <span className="eyebrow">
          <SparkleIcon size={15} />{" "}
          {user.role === "COUNSELLOR" ? "Your counselling workspace" : user.role === "ADMIN" ? "Counselling Unit overview" : "Your wellbeing space"}
        </span>
        <h1>
          {greetingFor(new Date())}, <strong>{user.role === "ADMIN" ? "Administrator" : user.fullName.split(" ")[0]}</strong>
        </h1>
        <p>{line}</p>
        {chips && <div className="hero-chips">{chips}</div>}
      </div>
      {art === "flower" ? <FlowerArt className="hero-art" /> : <MeditatingFigure className="hero-art" />}
    </section>
  );
}

async function StudentDashboard({ user }: { user: User }) {
  const now = new Date();
  const [upcoming, completed, unread, lastCheck, resources] = await Promise.all([
    prisma.appointment.findMany({
      where: { studentId: user.id, status: "SCHEDULED", startsAt: { gte: now } },
      include: { counsellor: { select: { id: true, fullName: true, counsellorProfile: { select: { officeLocation: true } } } } },
      orderBy: { startsAt: "asc" },
      take: 4,
    }),
    prisma.appointment.count({ where: { studentId: user.id, status: "COMPLETED" } }),
    unreadMessageCount(),
    prisma.screeningResult.findFirst({ where: { userId: user.id }, orderBy: { createdAt: "desc" } }),
    prisma.resource.findMany({ where: { published: true }, select: { slug: true, title: true, summary: true, category: true, durationMinutes: true } }),
  ]);
  const todayMood = await prisma.moodEntry.findUnique({ where: { userId_day: { userId: user.id, day: toDayKeyAccra(now) } } });
  const next = upcoming[0];
  // A different resource each day.
  const reco = resources.length ? resources[Math.floor(now.getTime() / 86400000) % resources.length] : null;

  const quick = [
    { href: "/counsellors", label: "Find a counsellor", icon: <UserSearchIcon size={22} />, tone: "" },
    { href: "/chat", label: "Ask Ama", icon: <SparkleIcon size={22} />, tone: "dark" },
    { href: "/screening", label: "Self-check", icon: <ClipboardIcon size={22} />, tone: "gold" },
    { href: "/messages", label: "Messages", icon: <ChatIcon size={22} />, tone: "sand" },
    { href: "/community", label: "Community", icon: <UsersIcon size={22} />, tone: "" },
    { href: "/resources", label: "Resources", icon: <BookIcon size={22} />, tone: "sand" },
  ];

  const tiles = [
    { href: "/counsellors", title: "Find a counsellor", text: "See who's free and book", icon: <GlassIcon name="find" size={26} tone="light" />, tone: "q-forest" },
    { href: "/chat", title: "Ask Ama", text: "Talk things through, any time", icon: <GlassIcon name="sparkle" size={26} />, tone: "q-lilac" },
    { href: "/screening", title: "Self-check", text: "A 2-minute reflection", icon: <GlassIcon name="clipboard" size={26} />, tone: "q-gold" },
    { href: "/messages", title: "Messages", text: unread ? `${unread} unread` : "Message your counsellor", icon: <GlassIcon name="messages" size={26} />, tone: "q-sky" },
    { href: "/community", title: "Community", text: "Anonymous peer support", icon: <GlassIcon name="community" size={26} />, tone: "q-mint" },
    { href: "/resources", title: "Resources", text: "Short self-help guides", icon: <GlassIcon name="book" size={26} />, tone: "q-blush" },
  ];

  return (
    <div className="bento">
      <div className="span-8">
        <Hero
          user={user}
          line="Breathe in calm. Here's everything for your wellbeing today, in one place."
          chips={
            <>
              <span className="hero-chip"><span className="dot"><CalendarIcon size={13} /></span>{next ? `Next session ${parts(next.startsAt).weekday.slice(0, 3)} ${fmtTime(next.startsAt)}` : "No session booked"}</span>
              <span className="hero-chip"><span className="dot"><ChatIcon size={13} /></span>{unread ? `${unread} unread message${unread === 1 ? "" : "s"}` : "No new messages"}</span>
            </>
          }
        />
      </div>

      <Link href="/screening" className="tile tile-lilac span-4" style={{ color: "inherit" }}>
        <Watermark corner="br" size={170} />
        <span className="eyebrow"><SparkleIcon size={15} /> Daily check-in</span>
        <h3 style={{ fontSize: "1.3rem", margin: 0 }}>{todayMood ? `Today you're feeling ${moodByValue(todayMood.mood)?.label.toLowerCase()}` : "How are you feeling today?"}</h3>
        <div className="mini-moods light">
          {[1, 2, 3, 4, 5].map((v) => (
            <span key={v} className={`mini-mood${todayMood?.mood === v ? " on" : ""}`}><MoodFace level={v} /></span>
          ))}
        </div>
        <span className="tile-foot small" style={{ color: "var(--forest)", fontWeight: 600 }}>{todayMood ? "Update your check-in" : "Tap to check in"} <ArrowRightIcon size={14} /></span>
      </Link>

      <div className="span-7">
        {next ? (
          <section className="next-card" style={{ height: "100%" }}>
            <Watermark corner="br" size={200} />
            <div className="spread">
              <span className="label">Your next session</span>
              <span className="badge badge-dark" style={{ background: "rgba(255,255,255,0.14)" }}>
                {TYPE_ICON[next.sessionType]} {SESSION_TYPE_LABEL[next.sessionType]}
              </span>
            </div>
            <div className="date-row">
              <span className="day">{parts(next.startsAt).day}</span>
              <span className="when">
                {parts(next.startsAt).weekday}, {parts(next.startsAt).monthYear}
                <br />
                <strong>{fmtTime(next.startsAt)}</strong> · 1 hour
              </span>
            </div>
            <div className="prep-tips">
              <span><LockIcon size={14} /> {next.sessionType === "IN_PERSON" ? "Arrive 5 minutes early" : "Find a quiet, private place"}</span>
              <span><ChatIcon size={14} /> You can message your counsellor first</span>
            </div>
            <div className="who">
              <Avatar name={next.counsellor.fullName} seed={next.counsellor.id} size="md" />
              <span style={{ flex: 1 }}>
                <strong>{next.counsellor.fullName}</strong>
                <span>{next.sessionType === "IN_PERSON" ? next.counsellor.counsellorProfile?.officeLocation || "ATU Counselling Unit" : "Your counsellor"}</span>
              </span>
              <Link href={`/appointments/${next.id}`} className="btn btn-light btn-small">
                Details <ArrowRightIcon size={15} />
              </Link>
            </div>
          </section>
        ) : (
          <section className="tile" style={{ height: "100%" }}>
            <EmptyState art="talking" title="No sessions booked yet" text="Talking to someone can help, whatever is on your mind. Booking takes about a minute.">
              <Link href="/counsellors" className="btn">Book a session <ArrowRightIcon size={16} /></Link>
            </EmptyState>
          </section>
        )}
      </div>

      <div className="span-5 stat-grid">
        <Kpi tone={1} icon="calendar" art="calendar" value={upcoming.length} label="Upcoming" href="/appointments" />
        <Kpi tone={2} icon="sprout" art="plant" value={completed} label="Completed" href="/appointments?view=list" />
        <Kpi tone={3} icon="messages" art="chat" value={unread} label="Unread" href="/messages" />
        <Kpi
          tone={4}
          icon="clipboard"
          art="lotus"
          value={lastCheck ? lastCheck.severity : "None yet"}
          small
          label={lastCheck ? `Self-check, ${timeAgo(lastCheck.createdAt)}` : "Self-check"}
          href="/screening"
        />
      </div>

      <div className="span-7" style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>
      <section className="tile">
        <h2 className="tile-title">Quick access</h2>
        <div className="quick-tiles">
          {tiles.map((q) => (
            <Link key={q.href} href={q.href} className={`quick-tile ${q.tone}`}>
              <span className="icon-circle">{q.icon}</span>
              <ArrowRightIcon size={15} className="go" />
              <strong>{q.title}</strong>
              <small>{q.text}</small>
            </Link>
          ))}
        </div>
      </section>

      <section className="tile" style={{ flex: 1 }}>
        <SunPathArt className="tile-art lg" style={{ width: 220, opacity: 0.85 }} />
        <div className="card-head" style={{ margin: 0 }}>
          <h2 className="tile-title">Coming up</h2>
          <Link href="/appointments">See all</Link>
        </div>
        {upcoming.length > 1 ? (
          upcoming.slice(1).map((a) => (
            <div key={a.id} className="session-row">
              <span className="time-chip">{parts(a.startsAt).day}<small>{parts(a.startsAt).weekday.slice(0, 3)}</small></span>
              <span className="grow">
                <strong>{a.counsellor.fullName}</strong>
                <span className="muted small">{fmtTime(a.startsAt)} · {SESSION_TYPE_LABEL[a.sessionType]}</span>
              </span>
            </div>
          ))
        ) : (
          <p className="muted small" style={{ margin: 0 }}>Nothing else booked. Regular sessions can help, if that feels right for you.</p>
        )}
      </section>

      </div>

      <div className="span-5" style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>
        <section className="tile tile-mint has-art" style={{ flex: 1 }}>
          <LotusArt className="tile-art lg" />
          <span className="eyebrow"><WindIcon size={15} /> One-minute breather</span>
          <div className="breather breather-lg">
            <div className="breath-orb" aria-hidden="true"><i /><i /><span>Breathe</span></div>
            <div className="breath-steps" aria-hidden="true"><span>In · 4s</span><span>Hold · 4s</span><span>Out · 4s</span></div>
            <p className="small">Breathe in as the circle grows, and out as it shrinks. Repeat four or five times.</p>
          </div>
          <Link href="/resources/box-breathing" className="small breather-link">Try box breathing <ArrowRightIcon size={13} /></Link>
        </section>
        {reco && (
          <section className="reco-card has-art" style={{ flex: 1 }}>
            <MugArt className="tile-art lg" />
            <span className="eyebrow"><BookmarkIcon size={15} /> Today&apos;s read</span>
            <h3>{reco.title}</h3>
            <p>{reco.summary}</p>
            <Link href={`/resources/${reco.slug}`} className="btn btn-small">
              <PlayIcon size={14} /> Read now · {reco.durationMinutes} min
            </Link>
          </section>
        )}
      </div>

      <section className="notice notice-crisis span-12">
        <span className="notice-icon"><LifeBuoyIcon /></span>
        <div>
          <strong>Need help right now?</strong>
          <p className="small">{CRISIS_MESSAGE}</p>
        </div>
      </section>
    </div>
  );
}

async function CounsellorDashboard({ user }: { user: User }) {
  const now = new Date();
  const today = dayRange(toDateKey(now));
  const [todays, upcomingCount, unread, flaggedThreads, flaggedReplies, needsUpdate] = await Promise.all([
    prisma.appointment.findMany({
      where: { counsellorId: user.id, startsAt: today, status: { not: "CANCELLED" } },
      include: { student: { select: { id: true, fullName: true } } },
      orderBy: { startsAt: "asc" },
    }),
    prisma.appointment.count({ where: { counsellorId: user.id, status: "SCHEDULED", startsAt: { gte: now } } }),
    unreadMessageCount(),
    prisma.thread.count({ where: { flagged: true, hidden: false } }),
    prisma.reply.count({ where: { flagged: true, hidden: false } }),
    prisma.appointment.count({ where: { counsellorId: user.id, status: "SCHEDULED", startsAt: { lt: now } } }),
  ]);
  const flagged = flaggedThreads + flaggedReplies;

  return (
    <div className="bento">
      <div className="span-12"><Hero user={user} art="figure" line="Here are your sessions, messages and anything that needs your attention today." /></div>

      <div className="span-12 grid grid-4">
        <Kpi tone="dark" icon="calendar" art="calendar" value={todays.length} label="Sessions today" href="/appointments" />
        <Kpi tone={1} icon="clock" art="clock" value={upcomingCount} label="Upcoming" href="/appointments" />
        <Kpi tone={2} icon="messages" art="chat" value={unread} label="Unread messages" href="/messages" />
        <Kpi tone={4} icon="shield" art="heart" value={flagged} label="Posts to follow up" href="/community" />
      </div>

      {(flagged > 0 || needsUpdate > 0) && (
        <div className="notice notice-warn span-12">
          {flagged > 0 && (
            <p>
              <strong>{flagged} community post{flagged === 1 ? "" : "s"}</strong> may show someone at risk. Look for the
              &quot;Follow up&quot; label in <Link href="/community">Community</Link> and reply with support.
            </p>
          )}
          {needsUpdate > 0 && (
            <p>
              <strong>{needsUpdate} past session{needsUpdate === 1 ? "" : "s"}</strong> still marked as scheduled.{" "}
              <Link href="/appointments">Update them on your board</Link>.
            </p>
          )}
        </div>
      )}

      <section className="tile span-8">
        <Watermark corner="br" size={200} />
        <div className="card-head" style={{ margin: 0 }}>
          <h2 className="tile-title">Today&apos;s sessions</h2>
          <Link href="/appointments">Open board</Link>
        </div>
        {todays.length === 0 ? (
          <EmptyState art="calm" title="No sessions today" text="A quieter day. Students can book any free hour you have set." />
        ) : (
          todays.map((a) => (
            <div key={a.id} className="session-row">
              <span className="time-chip">{fmtTime(a.startsAt)}<small>1 hour</small></span>
              <Avatar name={a.student.fullName} seed={a.student.id} size="md" />
              <span className="grow">
                <strong>{a.student.fullName}</strong>
                <span className="muted small">{SESSION_TYPE_LABEL[a.sessionType]}</span>
              </span>
              <StatusBadge status={a.status} />
              <Link href={`/appointments/${a.id}`} className="btn btn-small btn-outline">Open</Link>
            </div>
          ))
        )}
      </section>

      <div className="span-4" style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>
        <Link href="/availability" className="tile tile-mint" style={{ color: "inherit" }}>
          <h3 className="tile-title"><span className="icon-circle"><GlassIcon name="clock" size={22} /></span> Your hours</h3>
          <p className="small muted" style={{ margin: 0 }}>Students can only book inside the hours you set. Keep them up to date.</p>
          <span className="tile-foot small">Update hours <ArrowRightIcon size={14} /></span>
        </Link>
        <Link href="/messages" className="tile tile-sand" style={{ color: "inherit" }}>
          <h3 className="tile-title"><span className="icon-circle sand"><GlassIcon name="messages" size={22} /></span> Messages</h3>
          <p className="small muted" style={{ margin: 0 }}>{unread ? `${unread} unread message${unread === 1 ? "" : "s"} from students.` : "You're all caught up."}</p>
          <span className="tile-foot small">Open messages <ArrowRightIcon size={14} /></span>
        </Link>
      </div>
    </div>
  );
}

async function AdminDashboard({ user }: { user: User }) {
  const now = new Date();
  const today = dayRange(toDateKey(now));
  const [byRole, todaysAppts, openReports, activity] = await Promise.all([
    prisma.user.groupBy({ by: ["role"], _count: { _all: true } }),
    prisma.appointment.count({ where: { startsAt: today, status: { not: "CANCELLED" } } }),
    prisma.report.count({ where: { resolved: false } }),
    prisma.activityLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { user: { select: { id: true, fullName: true, role: true } } },
    }),
  ]);
  const count = (role: string) => byRole.find((r) => r.role === role)?._count._all ?? 0;

  return (
    <div className="bento">
      <div className="span-12"><Hero user={user} art="figure" line="An overview of the counselling service: people, sessions and anything needing moderation." /></div>

      <div className="span-12 grid grid-4">
        <Kpi tone={1} icon="community" art="group" value={count("STUDENT")} label="Students" href="/admin/users?role=STUDENT" />
        <Kpi tone={2} icon="find" art="idcard" value={count("COUNSELLOR")} label="Counsellors" href="/admin/users?role=COUNSELLOR" />
        <Kpi tone="dark" icon="clock" art="clock" value={todaysAppts} label="Sessions today" href="/admin/appointments" />
        <Kpi tone={4} icon="shield" art="shield" value={openReports} label="Open reports" href="/admin/moderation" />
      </div>

      <section className="tile span-8">
        <div className="card-head" style={{ margin: 0 }}>
          <h2 className="tile-title">Recent activity</h2>
          <Link href="/admin/logs">Full log</Link>
        </div>
        {activity.length === 0 && <EmptyState art="calendar" title="No activity yet" />}
        {activity.map((a) => (
          <div key={a.id} className="session-row">
            {a.user ? <Avatar name={a.user.fullName} seed={a.user.id} size="md" /> : <span className="icon-circle"><ShieldIcon size={18} /></span>}
            <span className="grow">
              <strong>{a.action}</strong>
              <span className="muted small">{a.user ? `${a.user.fullName} · ${a.user.role.toLowerCase()}` : "System"}</span>
            </span>
            <span className="muted small">{timeAgo(a.createdAt)}</span>
          </div>
        ))}
      </section>

      <div className="span-4" style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>
        {[
          { href: "/admin/users", title: "Add a counsellor", text: "Create accounts for Counselling Unit staff.", icon: <GlassIcon name="users" size={22} />, tone: "tile-mint" },
          { href: "/admin/moderation", title: "Moderation", text: openReports ? `${openReports} open report${openReports === 1 ? "" : "s"} to review.` : "No open reports.", icon: <GlassIcon name="shield" size={22} />, tone: "tile-sand" },
          { href: "/admin/resources", title: "Resources", text: "Publish guides students can read.", icon: <GlassIcon name="book" size={22} />, tone: "tile-gold" },
        ].map((t) => (
          <Link key={t.href} href={t.href} className={`tile ${t.tone}`} style={{ color: "inherit" }}>
            <h3 className="tile-title"><span className="icon-circle" style={{ background: "#fff" }}>{t.icon}</span> {t.title}</h3>
            <p className="small muted" style={{ margin: 0 }}>{t.text}</p>
            <span className="tile-foot small">Open <ArrowRightIcon size={14} /></span>
          </Link>
        ))}
      </div>
    </div>
  );
}
