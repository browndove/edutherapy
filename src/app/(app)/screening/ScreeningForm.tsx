"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState, type CSSProperties } from "react";
import { submitScreening } from "@/actions/screening";
import { ANSWER_OPTIONS, TOOLS, type ToolKey } from "@/lib/screening";
import { SubmitButton } from "@/components/SubmitButton";
import { CrisisNotice } from "@/components/CrisisNotice";
import { MeditatingFigure, Watermark } from "@/components/Illustrations";
import {
  AlertIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  BookIcon,
  CalendarCheckIcon,
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  HeartHandshakeIcon,
  LockIcon,
  SproutIcon,
} from "@/components/chat/Icons";
import { GlassIcon } from "@/components/GlassIcon";

// Plain-language glosses shown under each answer (display only; scoring uses the standard 0-3 values).
const HINTS = ["This hasn't bothered me", "Now and then", "Most days", "Almost all the time"];

const GUIDANCE: Record<string, string> = {
  Minimal: "Your answers suggest few symptoms right now. Keep doing what helps you, and check in again if things change.",
  Mild: "Your answers suggest some symptoms. Self-care and the resources here may help, and a counsellor is always happy to talk.",
  Moderate: "Your answers suggest symptoms that may be affecting your day-to-day life. We'd encourage you to book a session with a counsellor.",
  "Moderately severe": "Your answers suggest you're going through a lot. Please book a session with a counsellor soon. You deserve support.",
  Severe: "Your answers suggest you're struggling a great deal. Please reach out to a counsellor as soon as possible.",
};

export function ScreeningForm({ toolKey, loggedIn }: { toolKey: ToolKey; loggedIn: boolean }) {
  const tool = TOOLS[toolKey];
  const total = tool.items.length;
  const [state, action] = useActionState(submitScreening, undefined);
  const [answers, setAnswers] = useState<(number | null)[]>(() => Array(total).fill(null));
  const [step, setStep] = useState(0);
  const result = state?.result;

  const answeredAll = answers.every((a) => a !== null);
  const answeredCount = answers.filter((a) => a !== null).length;
  const current = answers[step];
  // Furthest question the student may jump to: every answered one, plus the first unanswered.
  const firstOpen = answers.findIndex((a) => a === null);
  const reachable = firstOpen === -1 ? total - 1 : firstOpen;
  const timeframe = tool.intro.split(",")[0];

  function pick(value: number) {
    const next = [...answers];
    next[step] = value;
    setAnswers(next);
    if (step < total - 1) setTimeout(() => setStep((s) => Math.min(s + 1, total - 1)), 260);
  }

  // Keyboard: 0-3 answers, arrow keys move between questions.
  useEffect(() => {
    if (result) return;
    function onKey(e: KeyboardEvent) {
      const el = e.target as HTMLElement | null;
      if (e.metaKey || e.ctrlKey || e.altKey || el?.closest("input[type=text], textarea")) return;
      if (/^[0-3]$/.test(e.key)) pickRef.current(Number(e.key));
      else if (e.key === "ArrowLeft") setStep((s) => Math.max(0, s - 1));
      else if (e.key === "ArrowRight") setStep((s) => (answersRef.current[s] !== null ? Math.min(total - 1, s + 1) : s));
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [total, result]);
  const pickRef = useRef(pick);
  pickRef.current = pick;
  const answersRef = useRef(answers);
  answersRef.current = answers;

  if (result) {
    const serious = result.severity !== "Minimal" && result.severity !== "Mild";
    const pct = Math.round((result.score / result.max) * 100);
    return (
      <div className="q-shell">
        <Link href="/screening" className="back-link" style={{ marginBottom: "0.9rem" }}><ArrowLeftIcon /> Back to check-in</Link>
        <div className="bento">
          {result.riskFlag && <div className="span-12"><CrisisNotice showBooking={loggedIn} /></div>}
          <section className="tile span-12" style={{ padding: "1.8rem" }}>
            <Watermark corner="br" size={220} />
            <div className="row" style={{ gap: "1.4rem", alignItems: "center" }}>
              <div className="score-ring" style={{ "--pct": `${pct}%` } as CSSProperties}>
                <strong>{result.score}</strong>
                <small>of {result.max}</small>
              </div>
              <div style={{ flex: 1, minWidth: 220 }}>
                <span className="eyebrow">{tool.name} result</span>
                <h1 style={{ fontSize: "1.8rem", margin: "0.25rem 0 0.4rem" }}>{result.severity}</h1>
                <p className="muted" style={{ margin: 0 }}>{GUIDANCE[result.severity]}</p>
              </div>
              <MeditatingFigure className="page-hero-art" />
            </div>
          </section>
          <section className={`tile ${serious ? "tile-forest" : "tile-mint"} span-6`}>
            <h3 className="tile-title"><CalendarCheckIcon /> Talk it through</h3>
            <p className="small" style={{ margin: 0 }}>A counsellor can help you make sense of these feelings and find a way forward.</p>
            <div className="tile-foot">
              <Link href={loggedIn ? "/counsellors" : "/signup"} className={serious ? "btn btn-light btn-small" : "btn btn-small"}>
                {loggedIn ? "Find a counsellor" : "Create an account to book"} <ArrowRightIcon size={15} />
              </Link>
            </div>
          </section>
          <section className="tile tile-sand span-6">
            <h3 className="tile-title"><BookIcon /> Look after yourself</h3>
            <p className="small muted" style={{ margin: 0 }}>Short guides on stress, sleep and anxiety, written for students.</p>
            <div className="tile-foot">
              <Link href="/resources" className="btn btn-small btn-outline">Browse resources</Link>
              {/* Plain link so the page reloads and the questionnaire resets */}
              <a href={`/screening?tool=${toolKey}`} className="btn btn-small btn-ghost">Take it again</a>
            </div>
          </section>
          <p className="span-12 small muted" style={{ display: "flex", gap: "0.45rem", alignItems: "center" }}>
            <LockIcon size={14} />
            {result.saved ? "Saved to your account. Only you can see it." : "Not linked to you. An anonymous score is kept only for service statistics."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <form action={action} className="q-shell q-stage q-layout">
      <Watermark corner="tr" size={300} />
      <input type="hidden" name="tool" value={toolKey} />
      {answers.map((a, i) => (
        <input key={i} type="hidden" name={`q${i}`} value={a ?? ""} />
      ))}

      <aside className="q-side">
        <Link href="/screening" className="back-link"><ArrowLeftIcon /> Back to check-in</Link>
        <div className="q-side-head">
          <span className="q-side-icon"><GlassIcon name={toolKey === "PHQ9" ? "heart" : "wind"} size={26} tone="light" /></span>
          <div>
            <h1>{tool.title.replace("-", "\u2011")}</h1>
            <p>{toolKey === "PHQ9" ? "Mood, energy and sleep" : "Worry, tension and restlessness"} over the last two weeks.</p>
          </div>
        </div>

        <div className="q-art"><MeditatingFigure /></div>

        <ol className="q-steps" aria-label="Questions">
          {tool.items.map((item, i) => {
            const done = answers[i] !== null;
            return (
              <li key={i}>
                <button
                  type="button"
                  className={`q-step${i === step ? " is-current" : ""}${done ? " is-done" : ""}`}
                  onClick={() => setStep(i)}
                  disabled={i > reachable}
                  aria-current={i === step ? "step" : undefined}
                  title={item}
                >
                  <span className="q-step-dot">{done && i !== step ? <CheckIcon size={12} /> : i + 1}</span>
                  <span className="q-step-label">{item}</span>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="q-ring-card">
          <div className="q-ring" style={{ "--pct": `${Math.round((answeredCount / total) * 100)}%` } as CSSProperties}>
            <strong>{Math.round((answeredCount / total) * 100)}%</strong>
          </div>
          <div>
            <strong>{answeredCount} of {total} answered</strong>
            <span>{answeredAll ? "Ready for your result" : `${total - answeredCount} to go. Take your time.`}</span>
          </div>
        </div>

        <ul className="q-facts">
          <li><ClockIcon size={15} /> About 2 minutes</li>
          <li><LockIcon size={15} /> {loggedIn ? "Saved only if you choose" : "Anonymous, no account needed"}</li>
        </ul>
      </aside>

      <div className="q-main">
        <div className="q-main-top">
          <span className="q-chip"><CalendarIcon size={14} /> {timeframe}</span>
          <span className="q-keys">Press <kbd>0</kbd>–<kbd>3</kbd> to answer · <kbd>←</kbd><kbd>→</kbd> to move</span>
        </div>
        <div className="q-progress" aria-hidden>
          <span style={{ width: `${(answeredCount / total) * 100}%` }} />
        </div>

        <section className="q-card" key={step}>
          <Watermark corner="br" size={210} />
          <div className="q-head">
            <span className="q-num" aria-hidden>{String(step + 1).padStart(2, "0")}</span>
            <div>
              <span className="q-eyebrow">Question {step + 1} <span>of {total}</span></span>
              <p className="q-text">{tool.items[step]}</p>
              <p className="q-sub">How often has this bothered you {timeframe.toLowerCase()}?</p>
            </div>
          </div>

          <div className="q-options" role="radiogroup" aria-label={tool.items[step]}>
            {ANSWER_OPTIONS.map((o) => (
              <label key={o.value} className="q-option">
                <input type="radio" name={`pick-${step}`} checked={current === o.value} onChange={() => pick(o.value)} />
                <span>
                  <span className="q-meter" aria-hidden>
                    {[1, 2, 3].map((n) => <i key={n} className={n <= o.value ? "on" : ""} />)}
                  </span>
                  <span className="q-option-label">{o.label}</span>
                  <span className="q-option-hint">{HINTS[o.value]}</span>
                  {current === o.value ? <span className="q-tick" aria-hidden><CheckIcon size={13} /></span> : <kbd>{o.value}</kbd>}
                </span>
              </label>
            ))}
          </div>

          {step === total - 1 && loggedIn && (
            <label className="check" style={{ marginTop: "1rem" }}>
              <input type="checkbox" name="save" /> Save this result to my account (only I can see it)
            </label>
          )}
          {state?.error && <p className="form-error" style={{ marginTop: "1rem" }}><AlertIcon /> {state.error}</p>}

          <div className="q-nav">
            <button type="button" className="btn btn-ghost btn-small" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
              <ArrowLeftIcon /> Previous
            </button>
            {step < total - 1 ? (
              <button type="button" className="btn btn-small" onClick={() => setStep((s) => s + 1)} disabled={current === null}>
                Next <ArrowRightIcon size={15} />
              </button>
            ) : answeredAll ? (
              <SubmitButton pendingText="Scoring..." className="btn btn-small">See my result <ArrowRightIcon size={15} /></SubmitButton>
            ) : (
              <span className="q-hint">Answer every question to see your result</span>
            )}
          </div>
        </section>

        <div className="q-reassure">
          <div><SproutIcon size={18} /><span><strong>No right or wrong answers.</strong> Go with your first instinct.</span></div>
          <div><HeartHandshakeIcon size={18} /><span><strong>You&apos;re not alone.</strong> Counsellors are here whatever your result.</span></div>
        </div>

        <p className="q-foot"><LockIcon size={14} /> {tool.name} is a standard public-domain screening questionnaire. It can&apos;t diagnose a condition.</p>
      </div>
    </form>
  );
}
