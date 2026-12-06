"use client";

import Link from "next/link";
import { useMemo, useRef, useState, type DragEvent } from "react";
import { findExistingStudents, importStudentBatch } from "@/actions/import";
import { toCsv } from "@/lib/csv";
import {
  IMPORT_BATCH,
  MAX_IMPORT_ROWS,
  checkRows,
  markExisting,
  parseStudentFile,
  type CheckedRow,
  type ImportBatchResult,
  type RowStatus,
} from "@/lib/student-import";
import {
  AlertIcon,
  ArrowRightIcon,
  CheckIcon,
  ClipboardIcon,
  CloseIcon,
  FileIcon,
  SparkleIcon,
  UsersIcon,
} from "@/components/chat/Icons";

type Stage = "input" | "checking" | "review" | "importing" | "done";
type Filter = "all" | RowStatus;
const PAGE = 100;

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const TEMPLATE = toCsv([
  ["Full name", "Email", "Student ID"],
  ["Yaw Mensah", "yaw.mensah@st.atu.edu.gh", "01221077D"],
  ["Abena Owusu", "abena.owusu@st.atu.edu.gh", "01222690D"],
]);

export function StudentImport() {
  const [stage, setStage] = useState<Stage>("input");
  const [paste, setPaste] = useState("");
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [rows, setRows] = useState<CheckedRow[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [shown, setShown] = useState(PAGE);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0, created: 0 });
  const [results, setResults] = useState<ImportBatchResult["skipped"]>([]);
  const [copied, setCopied] = useState(false);
  const stopRef = useRef(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const counts = useMemo(() => {
    const c = { ready: 0, exists: 0, problem: 0, fixed: 0 };
    for (const r of rows) {
      c[r.status]++;
      if (r.fixedCaps) c.fixed++;
    }
    return c;
  }, [rows]);
  const visible = useMemo(() => (filter === "all" ? rows : rows.filter((r) => r.status === filter)), [rows, filter]);

  async function readText(text: string, name: string) {
    setError("");
    setFileName(name);
    const parsed = parseStudentFile(text);
    if (parsed.error) {
      setError(parsed.error);
      return;
    }
    if (parsed.rows.length === 0) {
      setError("We couldn't find any students in that file.");
      return;
    }
    setNote(
      `${parsed.columns}${parsed.tooMany ? ` Only the first ${MAX_IMPORT_ROWS.toLocaleString()} rows were read; import the rest as a second file.` : ""}`,
    );
    setStage("checking");
    let checked = checkRows(parsed.rows);

    // Ask the server, in chunks, which students already have an account.
    try {
      const ready = checked.filter((r) => r.status === "ready");
      const emails = new Set<string>();
      const ids = new Set<string>();
      for (let i = 0; i < ready.length; i += 1000) {
        const chunk = ready.slice(i, i + 1000);
        const found = await findExistingStudents(chunk.map((r) => r.email), chunk.map((r) => r.studentNumber).filter(Boolean));
        found.emails.forEach((e) => emails.add(e));
        found.studentIds.forEach((s) => ids.add(s));
      }
      checked = markExisting(checked, emails, ids);
    } catch {
      setError("We couldn't check the list against existing accounts. Check your connection and try again.");
      setStage("input");
      return;
    }
    setRows(checked);
    setFilter(checked.some((r) => r.status === "problem") ? "problem" : "all");
    setShown(PAGE);
    setStage("review");
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    if (/\.(xlsx|xls|numbers|ods)$/i.test(file.name)) {
      setError("That's a spreadsheet file. In Excel or Google Sheets, choose File, then Save as (or Download) CSV, and upload that instead.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("That file is larger than 5 MB. Split it into smaller files.");
      return;
    }
    await readText(await file.text(), file.name);
  }

  function onDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setDragging(false);
    void onFile(e.dataTransfer.files?.[0]);
  }

  async function runImport() {
    const ready = rows.filter((r) => r.status === "ready");
    stopRef.current = false;
    setStage("importing");
    setProgress({ done: 0, total: ready.length, created: 0 });
    const skipped: ImportBatchResult["skipped"] = [];
    let created = 0;
    let processed = 0;
    for (let i = 0; i < ready.length; i += IMPORT_BATCH) {
      if (stopRef.current) break;
      const batch = ready.slice(i, i + IMPORT_BATCH).map(({ line, fullName, email, studentNumber }) => ({ line, fullName, email, studentNumber }));
      try {
        const res = await importStudentBatch(batch, i === 0, ready.length);
        if (res.error) throw new Error(res.error);
        created += res.created;
        skipped.push(...res.skipped);
      } catch {
        batch.forEach((r) => skipped.push({ line: r.line, email: r.email, reason: "Not imported: the connection dropped. Import this file again to finish; finished rows are skipped." }));
      }
      processed = Math.min(i + IMPORT_BATCH, ready.length);
      setProgress({ done: processed, total: ready.length, created });
    }
    // Rows after the point where the admin pressed Stop were never sent.
    ready.slice(processed).forEach((r) => skipped.push({ line: r.line, email: r.email, reason: "Not imported: stopped before this row" }));
    setResults(skipped);
    setStage("done");
  }

  function reportCsv() {
    const skippedByLine = new Map(results.map((s) => [s.line, s.reason]));
    return toCsv([
      ["Line", "Full name", "Email", "Student ID", "Result"],
      ...rows.map((r) => [
        r.line,
        r.fullName,
        r.email,
        r.studentNumber,
        r.status === "ready" ? (skippedByLine.get(r.line) ?? "Imported") : r.status === "exists" ? "Skipped: already has an account" : `Skipped: ${r.reason}`,
      ]),
    ]);
  }

  function problemsCsv() {
    return toCsv([
      ["Full name", "Email", "Student ID", "Problem"],
      ...rows.filter((r) => r.status === "problem").map((r) => [r.fullName, r.email, r.studentNumber, r.reason ?? ""]),
    ]);
  }

  function reset() {
    setStage("input");
    setRows([]);
    setPaste("");
    setFileName("");
    setError("");
    setNote("");
    setResults([]);
    if (fileRef.current) fileRef.current.value = "";
  }

  const signupUrl = typeof window !== "undefined" ? `${window.location.origin}/signup` : "/signup";
  const announcement = `EduTherapy, the ATU Counselling Unit's app, is ready for you. To activate your account, go to ${signupUrl}, choose Create account, and enter your university email and student ID. Then pick your own password. You can book a counsellor, message them privately, and find self-help guides. If you are in danger right now, call 112.`;

  async function copyAnnouncement() {
    try {
      await navigator.clipboard.writeText(announcement);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  /* ---------- Step 1: add the list ---------- */
  if (stage === "input" || stage === "checking") {
    return (
      <div className="bento">
        <section className="tile span-8 import-drop-tile">
          <h2 className="tile-title"><span className="step-num">1</span> Add your student list</h2>
          <label
            className={`dropzone${dragging ? " is-dragging" : ""}${stage === "checking" ? " is-busy" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
          >
            <input ref={fileRef} type="file" accept=".csv,.txt,.tsv,text/csv" className="sr-only" onChange={(e) => void onFile(e.target.files?.[0])} disabled={stage === "checking"} />
            <span className="dropzone-icon"><FileIcon size={26} /></span>
            {stage === "checking" ? (
              <>
                <strong>Checking {fileName || "your list"}...</strong>
                <span className="muted small">Looking for problems and students who already have accounts.</span>
                <span className="progress-indeterminate" aria-hidden />
              </>
            ) : (
              <>
                <strong>Drop a CSV file here, or <u>choose a file</u></strong>
                <span className="muted small">Up to {MAX_IMPORT_ROWS.toLocaleString()} students per file. Nothing is saved until you confirm.</span>
              </>
            )}
          </label>

          <div className="or-divider"><span>or paste from a spreadsheet</span></div>
          <div className="field">
            <label htmlFor="paste" className="sr-only">Paste rows from a spreadsheet</label>
            <textarea
              id="paste"
              className="paste-box"
              value={paste}
              onChange={(e) => setPaste(e.target.value)}
              placeholder={"Copy the columns from Excel or Google Sheets and paste them here, for example:\nYaw Mensah\tyaw.mensah@st.atu.edu.gh\t01221077D"}
              disabled={stage === "checking"}
            />
          </div>
          {error && <p className="form-error" role="alert"><AlertIcon /> {error}</p>}
          <div className="row" style={{ justifyContent: "space-between" }}>
            <button type="button" className="btn btn-ghost" onClick={() => download("edutherapy-students-template.csv", TEMPLATE)}>
              <FileIcon size={15} /> Download template
            </button>
            <button type="button" className="btn btn-lg" disabled={!paste.trim() || stage === "checking"} onClick={() => void readText(paste, "pasted rows")}>
              Check pasted rows <ArrowRightIcon size={16} />
            </button>
          </div>
        </section>

        <aside className="span-4 stack">
          <section className="tile tile-mint import-guide">
            <h2 className="tile-title">What the list needs</h2>
            <ul className="guide-list">
              <li><span><strong>Full name</strong><small>Or separate First name and Surname columns</small></span><span className="badge badge-primary">Required</span></li>
              <li><span><strong>Email</strong><small>The student&apos;s university email</small></span><span className="badge badge-primary">Required</span></li>
              <li><span><strong>Student ID</strong><small>Students enter it to activate their account</small></span><span className="badge">Recommended</span></li>
            </ul>
            <p className="small" style={{ margin: 0, color: "var(--forest)" }}>
              Column headings can be in any order. Names in CAPITALS are tidied to normal case.
            </p>
          </section>
          <section className="tile">
            <h2 className="tile-title">How students get in</h2>
            <ol className="steps-list">
              <li>You import the list. Each student gets an account that isn&apos;t activated yet.</li>
              <li>Students open the sign-up page and enter their university email and student ID.</li>
              <li>They choose their own password. No passwords are shared or sent.</li>
            </ol>
          </section>
        </aside>
      </div>
    );
  }

  /* ---------- Step 2: review ---------- */
  if (stage === "review") {
    const tabs: { key: Filter; label: string; n: number }[] = [
      { key: "all", label: "All rows", n: rows.length },
      { key: "ready", label: "Ready", n: counts.ready },
      { key: "exists", label: "Already registered", n: counts.exists },
      { key: "problem", label: "Problems", n: counts.problem },
    ];
    return (
      <div className="bento">
        <section className="tile span-12 import-summary">
          <div className="import-summary-head">
            <div>
              <h2 className="tile-title"><span className="step-num">2</span> Check the list</h2>
              <p className="small muted" style={{ margin: 0 }}>{fileName && <strong>{fileName}</strong>} · {rows.length.toLocaleString()} rows. {note}</p>
            </div>
            <button type="button" className="btn btn-ghost" onClick={reset}><CloseIcon size={15} /> Start over</button>
          </div>
          <div className="import-counts">
            <div className="ic ic-ready"><CheckIcon size={18} /><strong>{counts.ready.toLocaleString()}</strong><span>Ready to import</span></div>
            <div className="ic ic-exists"><UsersIcon size={18} /><strong>{counts.exists.toLocaleString()}</strong><span>Already registered, will be skipped</span></div>
            <div className="ic ic-problem"><AlertIcon size={18} /><strong>{counts.problem.toLocaleString()}</strong><span>Need fixing, will be skipped</span></div>
          </div>
          {counts.fixed > 0 && (
            <p className="small muted import-note"><SparkleIcon size={14} /> {counts.fixed.toLocaleString()} name{counts.fixed === 1 ? " was" : "s were"} in capitals and will be saved in normal case, for example &quot;{rows.find((r) => r.fixedCaps)?.fullName}&quot;.</p>
          )}
        </section>

        <section className="tile span-12 library">
          <div className="library-head">
            <nav className="pill-row" aria-label="Show rows">
              {tabs.map((t) => (
                <button key={t.key} type="button" className={`pill${filter === t.key ? " active" : ""}`} onClick={() => { setFilter(t.key); setShown(PAGE); }} aria-pressed={filter === t.key}>
                  {t.label} <b>{t.n.toLocaleString()}</b>
                </button>
              ))}
            </nav>
            {counts.problem > 0 && (
              <button type="button" className="btn btn-small btn-outline" onClick={() => download("students-to-fix.csv", problemsCsv())}>
                <FileIcon size={14} /> Download rows to fix
              </button>
            )}
          </div>
          {visible.length === 0 ? (
            <p className="small muted" style={{ margin: 0 }}>No rows here.</p>
          ) : (
            <div className="table-wrap">
              <table className="import-table">
                <thead>
                  <tr><th>Line</th><th>Full name</th><th>Email</th><th>Student ID</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {visible.slice(0, shown).map((r) => (
                    <tr key={r.line} className={`is-${r.status}`}>
                      <td className="muted">{r.line}</td>
                      <td>{r.fullName || <span className="muted">(empty)</span>}</td>
                      <td>{r.email || <span className="muted">(empty)</span>}</td>
                      <td>{r.studentNumber || <span className="muted">none</span>}</td>
                      <td>
                        {r.status === "ready" && <span className="badge badge-completed">Ready</span>}
                        {r.status === "exists" && <span className="badge">{r.reason}</span>}
                        {r.status === "problem" && <span className="badge badge-cancelled">{r.reason}</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {visible.length > shown && (
            <button type="button" className="btn btn-ghost" style={{ alignSelf: "center" }} onClick={() => setShown((s) => s + PAGE * 5)}>
              Show more ({(visible.length - shown).toLocaleString()} left)
            </button>
          )}
        </section>

        <section className="tile span-12 import-confirm">
          <div>
            <h2 className="tile-title"><span className="step-num">3</span> Import</h2>
            <p className="small muted" style={{ margin: 0 }}>
              {counts.ready > 0
                ? `${counts.ready.toLocaleString()} new student account${counts.ready === 1 ? "" : "s"} will be created, not yet activated. Rows that are already registered or need fixing are skipped.`
                : "There's nobody new to import. Fix the problem rows and upload them again."}
            </p>
          </div>
          <button type="button" className="btn btn-lg" disabled={counts.ready === 0} onClick={() => void runImport()}>
            <UsersIcon size={17} /> Import {counts.ready.toLocaleString()} student{counts.ready === 1 ? "" : "s"}
          </button>
        </section>
      </div>
    );
  }

  /* ---------- Importing ---------- */
  if (stage === "importing") {
    const pct = progress.total ? Math.round((progress.done / progress.total) * 100) : 0;
    return (
      <section className="tile import-progress" aria-live="polite">
        <h2 className="tile-title">Importing students...</h2>
        <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
          <span style={{ width: `${pct}%` }} />
        </div>
        <p className="small muted" style={{ margin: 0 }}>
          {progress.done.toLocaleString()} of {progress.total.toLocaleString()} checked · {progress.created.toLocaleString()} created. Keep this page open until it finishes.
        </p>
        <button type="button" className="btn btn-ghost" onClick={() => (stopRef.current = true)}>Stop after this batch</button>
      </section>
    );
  }

  /* ---------- Done ---------- */
  const created = progress.created;
  return (
    <div className="bento">
      <section className="tile span-7 import-done">
        <span className="done-badge"><CheckIcon size={26} /></span>
        <h2>{created.toLocaleString()} student{created === 1 ? "" : "s"} imported</h2>
        <p className="muted" style={{ margin: 0 }}>
          {results.length + counts.exists + counts.problem > 0
            ? `${(results.length + counts.exists + counts.problem).toLocaleString()} row${results.length + counts.exists + counts.problem === 1 ? " was" : "s were"} skipped. The report shows each row and why.`
            : "Every row was imported."}
        </p>
        <div className="row">
          <button type="button" className="btn" onClick={() => download("student-import-report.csv", reportCsv())}><FileIcon size={15} /> Download report</button>
          <Link href="/admin/users?status=pending" className="btn btn-outline">See imported students</Link>
          <button type="button" className="btn btn-ghost" onClick={reset}>Import another file</button>
        </div>
      </section>
      <section className="tile tile-mint span-5">
        <h2 className="tile-title">Tell students how to activate</h2>
        <p className="small" style={{ margin: 0, color: "var(--forest)" }}>Post this message on the student portal, by email or in class groups.</p>
        <blockquote className="announcement">{announcement}</blockquote>
        <button type="button" className="btn btn-small" onClick={() => void copyAnnouncement()} style={{ alignSelf: "flex-start" }}>
          {copied ? <><CheckIcon size={14} /> Copied</> : <><ClipboardIcon size={14} /> Copy message</>}
        </button>
      </section>
    </div>
  );
}
