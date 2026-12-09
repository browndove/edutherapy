import Link from "next/link";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { TIME_ZONE } from "@/lib/format";
import { toDayKeyAccra } from "@/lib/chat-format";
import { TOOLS, isToolKey } from "@/lib/screening";
import { reflectionFor } from "@/lib/mood";
import { MoodFace } from "@/components/MoodFace";
import { Watermark } from "@/components/Illustrations";
import {
  ArrowRightIcon,
  BrainIcon,
  ClipboardIcon,
  ClockIcon,
  LeafIcon,
  LockIcon,
  SproutIcon,
  WindIcon,
} from "@/components/chat/Icons";
import { MoodPicker } from "./MoodPicker";
import { Suspense } from "react";
import { aiCheckInQuestion } from "@/lib/checkin-ai";
import { checkInContext, partOfDay } from "@/lib/checkin-context";
import { GlassIcon } from "@/components/GlassIcon";
import { ScreeningForm } from "./ScreeningForm";

const DAY = 86400000;

/** AI-written check-in question, different on each visit; streamed in after the page loads. */
async function CheckInQuestion({ userId }: { userId: string | null }) {
  const question = await aiCheckInQuestion(await checkInContext(userId));
  return <h1>{question ?? "How are you feeling today?"}</h1>;
}

export default async function ScreeningPage({ searchParams }: { searchParams: Promise<{ tool?: string }> }) {
  const { tool } = await searchParams;
  const user = await getCurrentUser();
  const isStudent = user?.role === "STUDENT";

  // Questionnaire view
  if (tool && isToolKey(tool)) {
    return <ScreeningForm key={tool} toolKey={tool} loggedIn={isStudent} />;
  }

  // Check-in view
  const now = new Date();
  const todayKey = toDayKeyAccra(now);
  const days = Array.from({ length: 7 }, (_, i) => new Date(now.getTime() - (6 - i) * DAY));
  const keys = days.map(toDayKeyAccra);
  const entries = isStudent && user
    ? await prisma.moodEntry.findMany({ where: { userId: user.id, day: { in: keys } } })
    : [];
  const byDay = new Map(entries.map((e) => [e.day, e.mood]));
  let streak = 0;
  for (let i = keys.length - 1; i >= 0; i--) {
    if (byDay.has(keys[i])) streak++;
    else if (i !== keys.length - 1) break; // today can still be empty
  }
  const weekday = new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, weekday: "long" }).format(now);
  const longDate = new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, day: "numeric", month: "long", year: "numeric" }).format(now);

  return (
    <div>
      <section className="checkin">
        <Watermark corner="tr" size={320} />
        <span className="checkin-when">{weekday} {partOfDay(now)}</span>
        <Suspense fallback={<h1>How are you feeling today?</h1>}>
          <CheckInQuestion userId={isStudent && user ? user.id : null} />
        </Suspense>
        <MoodPicker initial={byDay.get(todayKey) ?? null} loggedIn={isStudent} />
      </section>

      <div className="bento">
        <section className="quote-card span-5">
          <Watermark corner="br" size={170} />
          <span className="badge badge-primary"><LeafIcon size={13} /> Today&apos;s reflection</span>
          <blockquote>&ldquo;{reflectionFor(todayKey)}&rdquo;</blockquote>
          <span className="muted small">{longDate}</span>
        </section>

        <section className="tile span-7">
          <h2 className="tile-title">
            <span className="icon-circle"><GlassIcon name="sprout" size={22} /></span>
            {isStudent ? (streak > 0 ? `${streak}-day check-in streak` : "Start your check-in streak") : "Keep track of your week"}
          </h2>
          {isStudent ? (
            <div className="streak">
              {days.map((d, i) => {
                const mood = byDay.get(keys[i]);
                const isToday = keys[i] === todayKey;
                return (
                  <span key={keys[i]} className="streak-day">
                    <span className={`streak-dot${mood ? " done" : ""}${isToday && !mood ? " today" : ""}`}>
                      {mood ? <MoodFace level={mood} className="streak-face" /> : null}
                    </span>
                    {isToday ? "Today" : new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, weekday: "short" }).format(d).slice(0, 2)}
                  </span>
                );
              })}
            </div>
          ) : (
            <>
              <p className="muted small" style={{ margin: 0 }}>
                Students with an account can save one check-in a day and see how their week has felt. Your check-ins are
                visible only to you.
              </p>
              <div className="tile-foot">
                <Link href="/signup" className="btn btn-small">Create an account <ArrowRightIcon size={15} /></Link>
                <Link href="/login" className="btn btn-small btn-outline">Log in</Link>
              </div>
            </>
          )}
        </section>

        {(["PHQ9", "GAD7"] as const).map((key) => {
          const t = TOOLS[key];
          return (
            <Link key={key} href={`/screening?tool=${key}`} className="tool-card span-4">
              <Watermark corner="br" size={150} />
              <span className={`icon-circle ${key === "PHQ9" ? "" : "sand"}`}>{key === "PHQ9" ? <GlassIcon name="heart" size={26} /> : <GlassIcon name="wind" size={26} />}</span>
              <h3 style={{ margin: "0.3rem 0 0" }}>{t.title}</h3>
              <p className="muted small" style={{ margin: 0 }}>
                {key === "PHQ9" ? "Reflect on your mood, energy and sleep over the last two weeks." : "Reflect on worry, tension and restlessness over the last two weeks."}
              </p>
              <div className="tool-meta">
                <span><ClipboardIcon size={13} /> {t.items.length} questions</span>
                <span><ClockIcon size={13} /> About 2 minutes</span>
              </div>
              <span className="btn btn-small" style={{ alignSelf: "flex-start", marginTop: "0.4rem" }}>Start <ArrowRightIcon size={15} /></span>
            </Link>
          );
        })}

        <section className="tile tile-forest span-4">
          <Watermark corner="br" size={170} />
          <span className="icon-circle" style={{ background: "rgba(255,255,255,0.14)" }}><GlassIcon name="lock" size={26} tone="light" /></span>
          <h3 style={{ margin: "0.3rem 0 0" }}>Private by design</h3>
          <p className="small" style={{ margin: 0 }}>
            You don&apos;t need an account for the questionnaires. Results are only linked to you if you choose to save them,
            and only you can see them. These are screening tools, not a diagnosis.
          </p>
        </section>
      </div>
    </div>
  );
}
