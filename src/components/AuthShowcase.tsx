"use client";

import { useEffect, useState } from "react";
import { GlassIcon, type GlassName } from "@/components/GlassIcon";
import { Watermark } from "@/components/Illustrations";

const SLIDES: { icon: GlassName; title: string; text: string }[] = [
  { icon: "calendar", title: "Talk to someone who listens", text: "Book a private session with an ATU counsellor, in person, by video or by phone." },
  { icon: "lock", title: "Private by design", text: "Your messages and session notes stay between you and your counsellor." },
  { icon: "sprout", title: "Support between sessions", text: "Daily check-ins, self-checks and short guides written for students." },
];

/** Dark feature panel on the auth screens: one slide at a time, rotating every few seconds. */
export function AuthShowcase() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % SLIDES.length), 5000);
    return () => clearInterval(t);
  }, [paused]);

  const s = SLIDES[i];
  return (
    <section className="auth-show" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-roledescription="carousel">
      <Watermark corner="tr" size={280} />
      <div className="auth-show-icon" key={`i${i}`}>
        <span className="auth-show-ring" aria-hidden />
        <GlassIcon name={s.icon} size={44} tone="light" />
      </div>
      <div className="auth-show-copy" key={`t${i}`} aria-live="polite">
        <h2>{s.title}</h2>
        <p>{s.text}</p>
      </div>
      <div className="auth-dots" role="tablist" aria-label="Features">
        {SLIDES.map((sl, n) => (
          <button key={sl.title} type="button" role="tab" aria-selected={n === i} aria-label={sl.title} className={n === i ? "on" : ""} onClick={() => setI(n)} />
        ))}
      </div>
    </section>
  );
}
