import Link from "next/link";
import type { User } from "@prisma/client";
import { prisma } from "@/lib/db";
import { api, unreadMessageCount } from "@/lib/api";
import type { ConversationSummary, PeerInbox, Reminder } from "@/lib/api-types";
import { HxCard, HxEmpty, HxIcon, HxRow, HxTools, type Tool } from "@/components/hx/Hx";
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
  BellIcon,
  ListIcon,
  PlusIcon,
  SmileIcon,
  TrophyIcon,
  UserPlusIcon,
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
  const todayKey = toDayKeyAccra(now);
  const safe = <T,>(p: Promise<T>, fallback: T) => p.catch(() => fallback);
  const [upcoming, unread, lastCheck, resources, todayMood, conversations, peer, reminders] = await Promise.all([
    prisma.appointment.findMany({
      where: { studentId: user.id, status: "SCHEDULED", startsAt: { gte: now } },
      include: { counsellor: { select: { id: true, fullName: true, counsellorProfile: { select: { officeLocation: true } } } } },
      orderBy: { startsAt: "asc" },
      take: 4,
    }),
    unreadMessageCount(),
    prisma.screeningResult.findFirst({ where: { userId: user.id }, orderBy: { createdAt: "desc" } }),
    prisma.resource.findMany({ where: { published: true }, select: { slug: true, title: true, summary: true, durationMinutes: true } }),
    prisma.moodEntry.findUnique({ where: { userId_day: { userId: user.id, day: todayKey } } }),
    safe(api<ConversationSummary[]>("/conversations"), []),
    safe(api<PeerInbox>("/peer/chats"), { chats: [], requests: [] }),
    safe(api<Reminder[]>("/reminders"), []),
  ]);
  const next = upcoming[0];
  const reco = resources.length ? resources[Math.floor(now.getTime() / 86400000) % resources.length] : null;
  const mood = todayMood ? moodByValue(todayMood.mood) : null;

  // This week (Mon-Sun) for the reminders strip, and what's due today.
  const openReminders = reminders.filter((r) => r.mine && !r.done);
  const dayKeyOf = (iso: string) => toDayKeyAccra(new Date(iso));
  const dueToday = openReminders.filter((r) => dayKeyOf(r.dueAt) === todayKey).sort((x, y) => x.dueAt.localeCompare(y.dueAt));
  const weekStart = new Date(now.getTime() - ((now.getUTCDay() + 6) % 7) * 86400000);
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart.getTime() + i * 86400000);
    const key = toDayKeyAccra(d);
    return { key, label: ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"][i], date: Number(parts(d).day), today: key === todayKey, busy: openReminders.some((r) => dayKeyOf(r.dueAt) === key) };
  });

  const unreadChats = [
    ...conversations.filter((c) => c.unread > 0).map((c) => ({ ...c, href: `/messages/${c.id}` })),
    ...peer.chats.filter((c) => c.unread > 0).map((c) => ({ ...c, href: `/messages/peer/${c.id}` })),
  ].sort((x, y) => y.updatedAt.localeCompare(x.updatedAt));
  const updateCount = unreadChats.length + (peer.requests.length ? 1 : 0) + (mood ? 0 : 1);

  const tools: Tool[] = [
    { href: "/counsellors", title: "Find a counsellor", text: "See who's free and book", icon: <UserSearchIcon size={20} />, tint: "forest" },
    { href: "/chat", title: "Ask Ama", text: "Talk things through, any time", icon: <SparkleIcon size={20} />, tint: "lilac" },
    { href: "/screening", title: "Self-check", text: "Mood and anxiety, 2 minutes", icon: <ClipboardIcon size={20} />, tint: "amber" },
    { href: "/messages", title: "Messages", text: unread ? `${unread} unread` : "Counsellors and students", icon: <ChatIcon size={20} />, tint: "sky", badge: unread },
    { href: "/reminders", title: "Reminders", text: dueToday.length ? `${dueToday.length} due today` : "Sessions, breaks, habits", icon: <BellIcon size={20} />, tint: "teal" },
    { href: "/resources/box-breathing", title: "Breathe", text: "A one-minute reset", icon: <WindIcon size={20} />, tint: "navy" },
    { href: "/community", title: "Community", text: "Anonymous peer support", icon: <UsersIcon size={20} />, tint: "green" },
    { href: "/resources", title: "Resources", text: "Short self-help guides", icon: <BookIcon size={20} />, tint: "blush" },
    { href: "/leaderboard", title: "Leaderboard", text: "This month's challenge", icon: <TrophyIcon size={20} />, tint: "sand" },
    { href: "/favourites", title: "Saved", text: "Guides you bookmarked", icon: <BookmarkIcon size={20} />, tint: "red" },
  ];

  return (
    <div className="hx-dash">
      <div className="hx-top">
        <section className="hx-card hx-status">
          <span className="hx-eyebrow">{parts(now).weekday} {greetingFor(now).replace(/^Good /, "").toLowerCase()}</span>
          <h1>
            {greetingFor(now)}, {user.fullName.split(" ")[0]}
          </h1>
          <p>
            {next
              ? `Your next session is ${parts(next.startsAt).weekday} at ${fmtTime(next.startsAt)} with ${next.counsellor.fullName}.`
              : "No session booked. Talking to someone can help, whatever is on your mind."}
          </p>
          <div className="hx-status-chips">
            <Link href="/appointments" className="hx-chip"><CalendarIcon size={14} /> {upcoming.length} upcoming</Link>
            <Link href="/messages" className="hx-chip"><ChatIcon size={14} /> {unread} unread</Link>
            <Link href="/screening" className="hx-chip"><SmileIcon size={14} /> {mood ? `Feeling ${mood.label.toLowerCase()}` : "Not checked in"}</Link>
          </div>
        </section>

        <section className="hx-card hx-alert">
          <span className="hx-alert-glow" aria-hidden />
          <div className="hx-alert-head">
            <HxIcon tint="red" size="lg"><LifeBuoyIcon size={20} /></HxIcon>
            <span>
              <strong>Need help right now?</strong>
              <span>Talk to someone today</span>
            </span>
          </div>
          <details className="hx-alert-more">
            <summary className="hx-alert-btn">Get support</summary>
            <p>{CRISIS_MESSAGE}</p>
            <Link href="/counsellors" className="hx-link">Book a counsellor</Link>
          </details>
        </section>
      </div>

      <HxTools title="Your tools" tools={tools} />

      <div className="hx-cols">
        <HxCard
          icon={<CalendarIcon size={18} />}
          tint="forest"
          title="Sessions"
          count={upcoming.length ? `${upcoming.length} upcoming` : null}
          href="/appointments"
        >
          {upcoming.length ? (
            upcoming.map((a, i) => (
              <HxRow
                key={a.id}
                icon={TYPE_ICON[a.sessionType]}
                tint={i === 0 ? "forest" : "sky"}
                title={a.counsellor.fullName}
                meta={`${parts(a.startsAt).weekday.slice(0, 3)} ${parts(a.startsAt).day} · ${fmtTime(a.startsAt)} · ${SESSION_TYPE_LABEL[a.sessionType]}`}
                sub={a.sessionType === "IN_PERSON" ? a.counsellor.counsellorProfile?.officeLocation || "ATU Counselling Unit" : undefined}
                href={`/appointments/${a.id}`}
                unread={i === 0}
                action={i === 0 ? <Link href={`/appointments/${a.id}`} className="hx-btn">Details</Link> : undefined}
              />
            ))
          ) : (
            <HxEmpty icon={<CalendarIcon size={20} />} title="No sessions booked" text="Booking takes about a minute." />
          )}
          {!upcoming.length && (
            <div className="hx-card-foot">
              <Link href="/counsellors" className="hx-btn">Book a session</Link>
            </div>
          )}
        </HxCard>

        <HxCard
          icon={<BellIcon size={18} />}
          tint="teal"
          title="Reminders"
          href="/reminders"
          action={<Link href="/reminders" className="hx-icon-btn" aria-label="Add a reminder"><PlusIcon size={16} /></Link>}
        >
          <div className="hx-week">
            {week.map((d) => (
              <span key={d.key} className={`hx-week-day${d.today ? " is-today" : ""}`}>
                <small>{d.label}</small>
                <b>{d.date}</b>
                <i className={d.busy ? "on" : ""} />
              </span>
            ))}
          </div>
          {dueToday.length ? (
            dueToday.slice(0, 4).map((r) => (
              <HxRow
                key={r.id}
                icon={<BellIcon size={16} />}
                tint="teal"
                title={r.title}
                meta={`${fmtTime(new Date(r.dueAt))}${r.shared ? ` · from ${r.createdBy.fullName}` : ""}`}
                href="/reminders"
              />
            ))
          ) : (
            <HxEmpty icon={<ListIcon size={20} />} title="Nothing due today" text="Reminders you add for today show up here." />
          )}
        </HxCard>

        <HxCard
          icon={<SparkleIcon size={18} />}
          tint="sky"
          title="Updates"
          count={updateCount ? `${updateCount} new` : null}
          href="/messages"
          linkLabel="Messages"
        >
          {!mood && (
            <HxRow
              icon={<SmileIcon size={16} />}
              tint="amber"
              title="Daily check-in"
              meta="You haven't checked in today"
              href="/screening"
              unread
              action={<Link href="/screening" className="hx-btn">Check in</Link>}
            />
          )}
          {peer.requests.length > 0 && (
            <HxRow
              icon={<UserPlusIcon size={16} />}
              tint="lilac"
              title={`${peer.requests.length} chat request${peer.requests.length === 1 ? "" : "s"}`}
              meta="Students who'd like to chat"
              href="/messages/requests"
              unread
              action={<Link href="/messages/requests" className="hx-btn">Open</Link>}
            />
          )}
          {unreadChats.slice(0, 3).map((c) => (
            <HxRow
              key={c.id}
              icon={<ChatIcon size={16} />}
              tint="sky"
              title={c.other.fullName}
              meta={c.lastMessage?.body ?? "New message"}
              sub={timeAgo(new Date(c.lastMessage?.createdAt ?? c.updatedAt))}
              href={c.href}
              unread
            />
          ))}
          {mood && (
            <HxRow icon={<SmileIcon size={16} />} tint="green" title="Checked in today" meta={`Feeling ${mood.label.toLowerCase()}`} href="/screening" />
          )}
          {lastCheck && (
            <HxRow icon={<ClipboardIcon size={16} />} tint="amber" title={`Self-check: ${lastCheck.severity}`} meta={timeAgo(lastCheck.createdAt)} href="/screening" />
          )}
          {reco && (
            <HxRow
              icon={<BookmarkIcon size={16} />}
              tint="blush"
              title="Today's read"
              meta={reco.title}
              sub={`${reco.durationMinutes} min read`}
              href={`/resources/${reco.slug}`}
            />
          )}
        </HxCard>
      </div>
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
