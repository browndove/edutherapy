import Link from "next/link";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { GlassIcon } from "@/components/GlassIcon";
import { CRISIS_MESSAGE } from "@/lib/crisis";
import { CalmHills, LotusArt, MeditatingFigure, PlantArt, TalkingArt, Watermark } from "@/components/Illustrations";
import {
  ArrowRightIcon,
  BookIcon,
  CalendarCheckIcon,
  ChatIcon,
  ClipboardIcon,
  LifeBuoyIcon,
  LockIcon,
  ShieldIcon,
  SparkleIcon,
  UsersIcon,
} from "@/components/chat/Icons";

const FEATURES: { title: string; text: string; icon: ReactNode; tone: string }[] = [
  { title: "Book a counsellor", text: "See when ATU counsellors are free and book an in-person, video or phone session in about a minute.", icon: <GlassIcon name="calendar" size={28} tone="light" />, tone: "dark" },
  { title: "Private messages", text: "Message your counsellor before or after a session. Only the two of you can read it.", icon: <GlassIcon name="messages" size={28} />, tone: "" },
  { title: "Anonymous self-check", text: "A short, standard mood or anxiety check (PHQ-9 or GAD-7). No account needed.", icon: <GlassIcon name="clipboard" size={28} />, tone: "gold" },
  { title: "Talk to Ama", text: "An AI wellbeing assistant that listens, shares coping ideas and points you to real help.", icon: <GlassIcon name="sparkle" size={28} />, tone: "sand" },
  { title: "Community threads", text: "Share experiences about exams, sleep or stress under a pseudonym. Moderated for safety.", icon: <GlassIcon name="community" size={28} />, tone: "" },
  { title: "Resources", text: "Short, practical guides on stress, sleep, anxiety and supporting a friend.", icon: <GlassIcon name="book" size={28} />, tone: "sand" },
];

export default function Home() {
  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="public-main">
        <section className="landing-hero">
          <div>
            <span className="eyebrow"><SparkleIcon size={15} /> Accra Technical University Counselling Unit</span>
            <h1 style={{ marginTop: "0.9rem" }}>
              Support for your studies <em>and</em> your wellbeing.
            </h1>
            <p className="lead">
              Find a counsellor, book a session and get support in a way that feels comfortable for you, from your phone
              or laptop.
            </p>
            <div className="row">
              <Link href="/signup" className="btn">Get started <ArrowRightIcon size={16} /></Link>
              <Link href="/screening" className="btn btn-outline">Try an anonymous self-check</Link>
            </div>
            <div className="trust-row">
              <span><LockIcon size={15} /> Private by design</span>
              <span><ShieldIcon size={15} /> Moderated community</span>
              <span><LifeBuoyIcon size={15} /> Crisis support always shown</span>
            </div>
          </div>

          <div className="hero-visual">
            <Watermark corner="tr" size={280} />
            <MeditatingFigure className="figure" />
            <CalmHills className="hills" />
            <div className="float-card float-a">
              <span className="icon-circle dark"><CalendarCheckIcon size={18} /></span>
              <span>
                <strong>Session booked</strong>
                <span className="muted">Thursday, 10:00 · Video</span>
              </span>
            </div>
            <div className="float-card float-b">
              <span className="icon-circle gold"><SparkleIcon size={18} /></span>
              <span>
                <strong>Ama</strong>
                <span className="muted">How are you feeling today?</span>
              </span>
            </div>
          </div>
        </section>

        <div className="section-title">
          <span className="eyebrow">Everything in one place</span>
          <h2>Gentle tools, real people</h2>
          <p className="muted">EduTherapy brings the Counselling Unit online, so asking for help is as simple as possible.</p>
        </div>

        <div className="bento">
          {FEATURES.map((f) => (
            <div key={f.title} className="card feature span-4">
              <Watermark corner="br" size={150} />
              <span className={`icon-circle ${f.tone}`}>{f.icon}</span>
              <h3>{f.title}</h3>
              <p className="muted small">{f.text}</p>
            </div>
          ))}
        </div>

        <div className="section-title" style={{ marginTop: "3rem" }}>
          <span className="eyebrow">How it works</span>
          <h2>Three gentle steps</h2>
        </div>
        <div className="bento landing-steps">
          {[
            { n: 1, title: "Check in with yourself", text: "Pick how you feel today, or take a short anonymous self-check. No account needed.", Art: LotusArt, tone: "tile-mint" },
            { n: 2, title: "Talk to someone", text: "Book an ATU counsellor in person, by phone or by video, or message them first.", Art: TalkingArt, tone: "tile-sand" },
            { n: 3, title: "Keep growing", text: "Read short guides, join anonymous threads and come back whenever you need.", Art: PlantArt, tone: "tile-blush" },
          ].map(({ n, title, text, Art, tone }) => (
            <div key={n} className={`tile ${tone} span-4`}>
              <Art className="step-art" />
              <span className="step-badge">{n}</span>
              <h3 style={{ margin: 0 }}>{title}</h3>
              <p className="small muted" style={{ margin: 0 }}>{text}</p>
            </div>
          ))}
        </div>

        <div className="notice notice-crisis" style={{ marginTop: "2rem" }}>
          <span className="notice-icon"><LifeBuoyIcon /></span>
          <div>
            <strong>Need help right now?</strong>
            <p>{CRISIS_MESSAGE}</p>
          </div>
        </div>
      </main>
      <footer className="footer">EduTherapy prototype for Accra Technical University. Not an emergency service.</footer>
    </>
  );
}
