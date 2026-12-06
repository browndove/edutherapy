"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { requestStudent, searchStudents, type StudentMatch } from "@/actions/peer";
import { Avatar } from "@/components/chat/Avatar";
import { AlertIcon, CheckIcon, SearchIcon, UserPlusIcon } from "@/components/chat/Icons";

/** Search students by name and send a chat request with one tap. */
export function StudentSearch() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<StudentMatch[]>([]);
  const [error, setError] = useState<string | undefined>();
  const [searched, setSearched] = useState(false);
  const [note, setNote] = useState("");
  const [sent, setSent] = useState<Record<string, true>>({});
  const [pending, startTransition] = useTransition();
  const [sending, setSending] = useState<string | null>(null);
  const seq = useRef(0);

  // Search 300 ms after typing stops; ignore answers to older searches.
  useEffect(() => {
    const query = q.trim();
    if (query.length < 2) {
      setResults([]);
      setSearched(false);
      setError(undefined);
      return;
    }
    const id = ++seq.current;
    const timer = setTimeout(() => {
      startTransition(async () => {
        const res = await searchStudents(query);
        if (id !== seq.current) return;
        setResults(res.results);
        setError(res.error);
        setSearched(true);
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [q]);

  async function ask(m: StudentMatch) {
    setSending(m.id);
    const res = await requestStudent(m.id, note);
    setSending(null);
    if (res?.ok) setSent((s) => ({ ...s, [m.id]: true }));
    else setError(res?.error);
  }

  return (
    <div className="stud-search">
      <div className="field">
        <label htmlFor="student-search">Search by name</label>
        <div className="input-icon">
          <SearchIcon />
          <input
            id="student-search"
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Start typing a name, e.g. Abena"
            autoComplete="off"
          />
        </div>
      </div>

      {q.trim().length >= 2 && (
        <div className="stud-results" aria-live="polite">
          {pending && !results.length && <p className="stud-empty">Searching...</p>}
          {searched && !pending && !results.length && !error && (
            <p className="stud-empty">No students found with that name. Try their email or student ID below.</p>
          )}
          {results.map((m) => {
            const state = sent[m.id] ? "requested" : m.state;
            return (
              <div key={m.id} className="stud-row">
                <Avatar name={m.fullName} seed={m.id} size="sm" />
                <span className="stud-name">{m.fullName}</span>
                {state === "none" && (
                  <button type="button" className="btn btn-small" onClick={() => ask(m)} disabled={sending === m.id}>
                    <UserPlusIcon size={15} /> {sending === m.id ? "Sending..." : "Request"}
                  </button>
                )}
                {state === "requested" && <span className="stud-state"><CheckIcon size={14} /> Requested</span>}
                {state === "incoming" && <Link href="/messages/requests" className="btn btn-small btn-outline">Respond</Link>}
                {state === "chatting" && m.chatId && <Link href={`/messages/peer/${m.chatId}`} className="btn btn-small btn-outline">Open chat</Link>}
              </div>
            );
          })}
        </div>
      )}
      {error && <p className="form-error" role="alert"><AlertIcon /> {error}</p>}

      <div className="field stud-note">
        <label htmlFor="search-note">A short note <span className="label-optional">optional</span></label>
        <input id="search-note" type="text" maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Hi, it's Ama from Level 300 Accounting" />
        <p className="field-hint">Sent with your request, so they know who you are.</p>
      </div>
    </div>
  );
}
