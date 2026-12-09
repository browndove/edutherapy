"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { createReminder, deleteReminder, updateReminder } from "@/actions/reminders";
import type { Person, Reminder } from "@/lib/api-types";
import { TIME_ZONE } from "@/lib/format";
import {
  AlertIcon,
  CheckIcon,
  ClockIcon,
  CloseIcon,
  PencilIcon,
  PlusIcon,
  ReplyArrowIcon,
  SearchIcon,
  ShareIcon,
  SortIcon,
  TrashIcon,
  UsersIcon,
} from "@/components/chat/Icons";

type Tab = "all" | "upcoming" | "past";

/** Tell the alarm (src/components/ReminderAlarm.tsx) to reload, even if live updates are down. */
const nudgeAlarm = () => window.dispatchEvent(new Event("et:reminders"));

const whenFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: TIME_ZONE,
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

function fmtWhen(iso: string) {
  // "1 Jul, 3:00 pm" -> "1 Jul, 3:00 PM"
  return whenFmt.format(new Date(iso)).replace(/\b(am|pm)\b/, (m) => m.toUpperCase());
}

const pad = (n: number) => String(n).padStart(2, "0");
const toDateInput = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const toTimeInput = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

/** Quick picks for the time, in the user's own clock. */
function presets(now: Date): { label: string; at: Date }[] {
  const inHour = new Date(now.getTime() + 3600_000);
  inHour.setSeconds(0, 0);
  const tonight = new Date(now);
  tonight.setHours(20, 0, 0, 0);
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(9, 0, 0, 0);
  const list = [{ label: "In 1 hour", at: inHour }];
  if (tonight > now) list.push({ label: "Tonight, 8 PM", at: tonight });
  list.push({ label: "Tomorrow, 9 AM", at: tomorrow });
  return list;
}

type Draft = { id?: string; title: string; note: string; date: string; time: string; studentId: string };

function blankDraft(): Draft {
  const at = new Date(Date.now() + 3600_000);
  at.setMinutes(0, 0, 0);
  return { title: "", note: "", date: toDateInput(at), time: toTimeInput(at), studentId: "" };
}

export function RemindersView({
  reminders,
  students,
  isCounsellor,
}: {
  reminders: Reminder[];
  students: Person[];
  isCounsellor: boolean;
}) {
  const [items, setItems] = useState(reminders);
  const [tab, setTab] = useState<Tab>("all");
  const [query, setQuery] = useState("");
  const [newestFirst, setNewestFirst] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState("");
  const [saving, startSave] = useTransition();
  const [now, setNow] = useState(() => Date.now());

  // Fresh data from the server (after saving, or a live update) replaces the local copy.
  useEffect(() => setItems(reminders), [reminders]);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);

  const isPast = (r: Reminder) => r.done || Date.parse(r.dueAt) < now;
  const counts = {
    all: items.length,
    upcoming: items.filter((r) => !isPast(r)).length,
    past: items.filter(isPast).length,
  };

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((r) => (tab === "all" ? true : tab === "upcoming" ? !isPast(r) : isPast(r)))
      .filter(
        (r) =>
          !q ||
          r.title.toLowerCase().includes(q) ||
          r.note.toLowerCase().includes(q) ||
          r.createdBy.fullName.toLowerCase().includes(q) ||
          r.user.fullName.toLowerCase().includes(q),
      )
      .sort((a, b) => (Date.parse(a.dueAt) - Date.parse(b.dueAt)) * (newestFirst ? -1 : 1));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, tab, query, newestFirst, now]);

  function toggleDone(r: Reminder) {
    const done = !r.done;
    setItems((list) => list.map((x) => (x.id === r.id ? { ...x, done } : x)));
    void updateReminder(r.id, { done }).then((res) => {
      nudgeAlarm();
      if (!res.ok) {
        setItems((list) => list.map((x) => (x.id === r.id ? { ...x, done: r.done } : x)));
        setError(res.error);
      }
    });
  }

  function remove(r: Reminder) {
    setItems((list) => list.filter((x) => x.id !== r.id));
    void deleteReminder(r.id).then((res) => {
      nudgeAlarm();
      if (!res.ok) {
        setItems((list) => [...list, r]);
        setError(res.error);
      }
    });
  }

  function edit(r: Reminder) {
    const at = new Date(r.dueAt);
    setError("");
    setDraft({ id: r.id, title: r.title, note: r.note, date: toDateInput(at), time: toTimeInput(at), studentId: "" });
  }

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    const at = new Date(`${draft.date}T${draft.time}`);
    if (!draft.title.trim()) return setError("Give the reminder a title.");
    if (Number.isNaN(at.getTime())) return setError("Choose a date and time.");
    setError("");
    startSave(async () => {
      const dueAt = at.toISOString();
      const res = draft.id
        ? await updateReminder(draft.id, { title: draft.title, note: draft.note, dueAt })
        : await createReminder({ title: draft.title, note: draft.note, dueAt, studentId: draft.studentId });
      if (!res.ok) return setError(res.error);
      const saved = res.reminder;
      if (saved) setItems((list) => [...list.filter((x) => x.id !== saved.id), saved]);
      nudgeAlarm();
      setDraft(null);
    });
  }

  return (
    <div className="rm">
      <header className="rm-head">
        <h1>Reminders</h1>
        <div className="rm-head-actions">
          <button
            type="button"
            className="rm-round"
            onClick={() => setNewestFirst((v) => !v)}
            aria-label={newestFirst ? "Sort: latest first" : "Sort: soonest first"}
            title={newestFirst ? "Latest first" : "Soonest first"}
          >
            <SortIcon size={20} />
          </button>
          <button
            type="button"
            className="rm-round rm-round-primary"
            onClick={() => {
              setError("");
              setDraft(blankDraft());
            }}
            aria-label="Add a reminder"
          >
            <PlusIcon size={20} />
          </button>
        </div>
      </header>

      <label className="rm-search">
        <SearchIcon size={18} />
        <input
          type="search"
          placeholder="Search reminders"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search reminders"
        />
      </label>

      <div className="rm-tabs" role="tablist">
        {(["all", "upcoming", "past"] as Tab[]).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            className={`rm-tab${tab === t ? " active" : ""}`}
            onClick={() => setTab(t)}
          >
            {t === "all" ? "All" : t === "upcoming" ? "Upcoming" : "Past"}
            <span className="count">{counts[t]}</span>
          </button>
        ))}
      </div>

      {error && !draft && (
        <p className="rm-error" role="alert">
          <AlertIcon size={16} /> {error}
        </p>
      )}

      {shown.length === 0 ? (
        <div className="rm-empty">
          <ClockIcon size={28} />
          <p>
            {items.length === 0
              ? isCounsellor
                ? "No reminders yet. Add one for yourself, or share one with a student."
                : "No reminders yet. Add one for a session, a breathing break or anything you want a nudge for."
              : "Nothing here."}
          </p>
          {items.length === 0 && (
            <button type="button" className="btn btn-small" onClick={() => setDraft(blankDraft())}>
              <PlusIcon size={16} /> Add a reminder
            </button>
          )}
        </div>
      ) : (
        <ul className="rm-list">
          {shown.map((r) => {
            const overdue = !r.done && Date.parse(r.dueAt) < now;
            return (
              <li key={r.id} className={`rm-card${r.done ? " is-done" : ""}`}>
                <div className="rm-card-top">
                  <div className="rm-tags">
                    {r.done ? (
                      <span className="rm-tag rm-tag-done"><CheckIcon size={12} /> Done</span>
                    ) : overdue ? (
                      <span className="rm-tag rm-tag-overdue"><AlertIcon size={12} /> Overdue</span>
                    ) : (
                      <span className="rm-tag rm-tag-upcoming"><ClockIcon size={12} /> Upcoming</span>
                    )}
                    {r.shared && <span className="rm-tag rm-tag-shared"><ShareIcon size={12} /> Shared</span>}
                  </div>
                  {r.mine && (
                    <button
                      type="button"
                      role="switch"
                      aria-checked={r.done}
                      aria-label={r.done ? `Mark "${r.title}" not done` : `Mark "${r.title}" done`}
                      className={`rm-switch${r.done ? " on" : ""}`}
                      onClick={() => toggleDone(r)}
                    >
                      <span />
                    </button>
                  )}
                </div>
                <h2 className="rm-title">{r.title}</h2>
                {r.note && (
                  <p className="rm-note">
                    <ReplyArrowIcon size={15} /> {r.note}
                  </p>
                )}
                <footer className="rm-foot">
                  <span className="rm-who">
                    <UsersIcon size={15} />
                    <span>
                      {!r.shared ? "Just for you" : r.mine ? `Added by ${r.createdBy.fullName}` : `Shared with ${r.user.fullName}`}
                    </span>
                  </span>
                  <span className="rm-when">
                    <ClockIcon size={14} /> {fmtWhen(r.dueAt)}
                  </span>
                  {r.canEdit && (
                    <span className="rm-edit">
                      <button type="button" onClick={() => edit(r)} aria-label={`Edit "${r.title}"`}>
                        <PencilIcon size={15} />
                      </button>
                      <button type="button" onClick={() => remove(r)} aria-label={`Delete "${r.title}"`}>
                        <TrashIcon size={15} />
                      </button>
                    </span>
                  )}
                </footer>
              </li>
            );
          })}
        </ul>
      )}

      {draft && (
        <div className="rm-sheet-backdrop" onClick={() => !saving && setDraft(null)}>
          <form
            className="rm-sheet"
            onSubmit={save}
            onClick={(e) => e.stopPropagation()}
            aria-label={draft.id ? "Edit reminder" : "New reminder"}
          >
            <div className="rm-sheet-head">
              <h2>{draft.id ? "Edit reminder" : "New reminder"}</h2>
              <button type="button" className="rm-round" onClick={() => setDraft(null)} aria-label="Close">
                <CloseIcon size={18} />
              </button>
            </div>

            <label className="rm-field">
              <span>Title</span>
              <input
                type="text"
                value={draft.title}
                maxLength={120}
                placeholder="e.g. Session with my counsellor"
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                autoFocus
              />
            </label>
            <label className="rm-field">
              <span>Note (optional)</span>
              <textarea
                rows={2}
                value={draft.note}
                maxLength={500}
                placeholder="Anything you want to remember"
                onChange={(e) => setDraft({ ...draft, note: e.target.value })}
              />
            </label>

            <div className="rm-presets">
              {presets(new Date()).map((p) => (
                <button
                  key={p.label}
                  type="button"
                  className="chat-filter"
                  onClick={() => setDraft({ ...draft, date: toDateInput(p.at), time: toTimeInput(p.at) })}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div className="rm-row">
              <label className="rm-field">
                <span>Date</span>
                <input type="date" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} />
              </label>
              <label className="rm-field">
                <span>Time</span>
                <input type="time" value={draft.time} onChange={(e) => setDraft({ ...draft, time: e.target.value })} />
              </label>
            </div>

            {isCounsellor && !draft.id && (
              <label className="rm-field">
                <span>For</span>
                <select value={draft.studentId} onChange={(e) => setDraft({ ...draft, studentId: e.target.value })}>
                  <option value="">Just me</option>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      Share with {s.fullName}
                    </option>
                  ))}
                </select>
                {students.length === 0 && (
                  <small className="muted">You can share reminders with students once they book or message you.</small>
                )}
              </label>
            )}

            {error && (
              <p className="rm-error" role="alert">
                <AlertIcon size={16} /> {error}
              </p>
            )}
            <div className="rm-sheet-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setDraft(null)} disabled={saving}>
                Cancel
              </button>
              <button type="submit" className="btn" disabled={saving}>
                {saving ? "Saving..." : draft.id ? "Save changes" : "Add reminder"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
