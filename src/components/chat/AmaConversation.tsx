"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { CrisisNotice } from "@/components/CrisisNotice";
import { ArrowUpIcon, BookIcon, LockIcon, ClockIcon, SparkleIcon, UserSearchIcon, UsersIcon } from "./Icons";

type Msg = { id: string; role: "user" | "assistant"; content: string; time: string };

const SUGGESTIONS: { label: string; text: string; icon: ReactNode }[] = [
  { label: "Stress", text: "I'm stressed about my exams", icon: <BookIcon size={14} /> },
  { label: "Sleep", text: "I can't sleep well lately", icon: <ClockIcon size={14} /> },
  { label: "Connection", text: "I feel lonely on campus", icon: <UsersIcon size={14} /> },
  { label: "Getting help", text: "How do I book a counsellor?", icon: <UserSearchIcon size={14} /> },
];

function nowTime() {
  return new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Accra", hour: "2-digit", minute: "2-digit" }).format(new Date());
}

export function AmaConversation({
  sessionId,
  greeting,
  initialMessages,
  initialCrisis = false,
}: {
  sessionId: string | null;
  greeting: string;
  initialMessages: Msg[];
  initialCrisis?: boolean;
}) {
  const router = useRouter();
  const [messages, setMessages] = useState<Msg[]>(initialMessages);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [crisis, setCrisis] = useState(initialCrisis);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const isEmpty = messages.length === 0 && !sending;

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, sending]);

  async function send(content: string) {
    const message = content.trim();
    if (!message || sending) return;
    setError("");
    setText("");
    if (inputRef.current) inputRef.current.style.height = "";
    setMessages((m) => [...m, { id: `local-${Date.now()}`, role: "user", content: message, time: nowTime() }]);
    setSending(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ sessionId, message }),
      });
      const data = (await res.json()) as { sessionId?: string; reply?: string; crisis?: boolean; error?: string };
      if (!res.ok || !data.reply || !data.sessionId) throw new Error(data.error || "Something went wrong.");
      const reply = data.reply;
      setMessages((m) => [...m, { id: `local-${Date.now()}-a`, role: "assistant", content: reply, time: nowTime() }]);
      if (data.crisis) setCrisis(true);
      if (!sessionId) router.replace(`/chat/${data.sessionId}`);
      else router.refresh(); // updates the history list
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSending(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void send(text);
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void send(text);
    }
  }

  const composer = (
    <form className="ama-composer" onSubmit={onSubmit}>
      <textarea
        ref={inputRef}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          e.currentTarget.style.height = "";
          e.currentTarget.style.height = `${Math.min(e.currentTarget.scrollHeight, 180)}px`;
        }}
        onKeyDown={onKeyDown}
        placeholder="Ask Ama anything..."
        rows={2}
        maxLength={2000}
        aria-label="Message Ama"
      />
      <div className="ama-composer-bar">
        <span className="ama-disclaimer"><LockIcon size={13} /> Ama is an AI, not a counsellor, and can make mistakes.</span>
        <button type="submit" className={`ama-send${text.trim() ? " ready" : ""}`} disabled={sending || !text.trim()} aria-label="Send">
          <ArrowUpIcon />
        </button>
      </div>
    </form>
  );

  return (
    <div className="ama-main">
      <div className="ama-topline">
        <Link href="/counsellors" className="ama-human-link"><UserSearchIcon size={15} /> Talk to a person instead</Link>
      </div>

      {isEmpty ? (
        <div className="ama-welcome">
          <div className="ama-orb" aria-hidden>
            <span><SparkleIcon size={30} /></span>
          </div>
          <h2>{greeting}</h2>
          <p>Talk through what&apos;s on your mind, get coping ideas, or find your way around EduTherapy.</p>
          <div className="ama-dock">
            {composer}
            <div className="ama-suggestions">
              {SUGGESTIONS.map((s) => (
                <button key={s.text} type="button" onClick={() => void send(s.text)}>
                  <span className="ama-suggestion-label">{s.icon} {s.label}</span>
                  <span>{s.text}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="ama-scroll" ref={scrollRef}>
            <div className="ama-column">
              {messages.map((m) =>
                m.role === "user" ? (
                  <div key={m.id} className="ama-msg ama-msg-user">
                    <div className="ama-user-bubble">{m.content}</div>
                  </div>
                ) : (
                  <div key={m.id} className="ama-msg ama-msg-ai">
                    <span className="ama-mini-orb" aria-hidden><SparkleIcon size={14} /></span>
                    <div className="ama-ai-text">{m.content}</div>
                  </div>
                ),
              )}
              {sending && (
                <div className="ama-msg ama-msg-ai">
                  <span className="ama-mini-orb" aria-hidden><SparkleIcon size={14} /></span>
                  <div className="ama-ai-text" aria-label="Ama is typing">
                    <span className="typing"><i /><i /><i /></span>
                  </div>
                </div>
              )}
              {crisis && <CrisisNotice />}
              {error && <p className="form-error">{error}</p>}
            </div>
          </div>
          <div className="ama-dock ama-dock-bottom">{composer}</div>
        </>
      )}
    </div>
  );
}
