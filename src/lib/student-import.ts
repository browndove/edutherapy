// Rules for importing a student list. Used in the browser (to check the file before anything
// is saved) and on the server (which checks every row again before creating accounts).
import { parseCsv } from "./csv";

export const MAX_IMPORT_ROWS = 10000;
export const IMPORT_BATCH = 500;

export type ImportRow = { line: number; fullName: string; email: string; studentNumber: string };
export type RowStatus = "ready" | "exists" | "problem";
export type CheckedRow = ImportRow & { status: RowStatus; reason?: string; fixedCaps?: boolean };
export type ImportBatchResult = { created: number; skipped: { line: number; email: string; reason: string }[]; error?: string };

const NAME_HEADERS = ["full name", "fullname", "name", "student name", "names"];
const FIRST_HEADERS = ["first name", "firstname", "given name", "other names", "othernames"];
const LAST_HEADERS = ["last name", "lastname", "surname", "family name"];
const EMAIL_HEADERS = ["email", "e-mail", "email address", "student email", "university email"];
const ID_HEADERS = ["student id", "student number", "studentid", "student no", "index number", "index no", "id", "matric number", "reference number"];

const norm = (s: string) => s.toLowerCase().replace(/[_.]/g, " ").replace(/\s+/g, " ").trim();

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const STUDENT_ID_RE = /^[A-Z0-9/-]{4,20}$/;

/** "KWAME  MENSAH" -> "Kwame Mensah". Names already in mixed case are left alone. */
export function tidyName(raw: string): { name: string; fixedCaps: boolean } {
  const name = raw.replace(/\s+/g, " ").trim();
  const letters = name.replace(/[^A-Za-z]/g, "");
  if (letters.length > 1 && (letters === letters.toUpperCase() || letters === letters.toLowerCase())) {
    const fixed = name.toLowerCase().replace(/(^|[\s'-])([a-z])/g, (_, p: string, c: string) => p + c.toUpperCase());
    return { name: fixed, fixedCaps: fixed !== name };
  }
  return { name, fixedCaps: false };
}

export type ParsedFile = { rows: ImportRow[]; headerFound: boolean; columns: string; tooMany: boolean; error?: string };

/**
 * Read pasted text or a CSV file. Finds the name, email and student ID columns by their headings;
 * with no headings, assumes the order: full name, email, student ID.
 */
export function parseStudentFile(text: string): ParsedFile {
  const table = parseCsv(text);
  if (table.length === 0) return { rows: [], headerFound: false, columns: "", tooMany: false, error: "The file is empty." };

  const header = table[0].map(norm);
  const find = (names: string[]) => header.findIndex((h) => names.includes(h));
  let nameCol = find(NAME_HEADERS);
  const firstCol = find(FIRST_HEADERS);
  const lastCol = find(LAST_HEADERS);
  let emailCol = find(EMAIL_HEADERS);
  let idCol = find(ID_HEADERS);
  const headerFound = emailCol !== -1 && (nameCol !== -1 || firstCol !== -1 || lastCol !== -1);

  let body = table;
  if (headerFound) {
    body = table.slice(1);
  } else {
    // No headings: guess by content. The email column is the one with "@".
    const width = Math.max(...table.slice(0, 20).map((r) => r.length));
    if (width < 2) return { rows: [], headerFound: false, columns: "", tooMany: false, error: "We need at least two columns: full name and email." };
    emailCol = [...Array(width).keys()].find((c) => table.slice(0, 20).some((r) => (r[c] ?? "").includes("@"))) ?? 1;
    nameCol = emailCol === 0 ? 1 : 0;
    idCol = [...Array(width).keys()].find((c) => c !== emailCol && c !== nameCol) ?? -1;
    if (table[0].every((c) => !c.includes("@"))) body = table.slice(1); // probably an unrecognised heading row
  }

  const tooMany = body.length > MAX_IMPORT_ROWS;
  const offset = headerFound || body !== table ? 2 : 1; // spreadsheet line numbers start at 1, plus the heading
  const rows = body.slice(0, MAX_IMPORT_ROWS).map((r, i) => {
    const full =
      nameCol !== -1 ? r[nameCol] ?? "" : [firstCol !== -1 ? r[firstCol] : "", lastCol !== -1 ? r[lastCol] : ""].filter(Boolean).join(" ");
    return {
      line: i + offset,
      fullName: full ?? "",
      email: (r[emailCol] ?? "").trim(),
      studentNumber: idCol !== -1 ? (r[idCol] ?? "").trim() : "",
    };
  });

  const describe = headerFound
    ? `Found columns: ${[nameCol !== -1 ? "full name" : "first and last name", "email", idCol !== -1 ? "student ID" : null].filter(Boolean).join(", ")}.`
    : `No headings found, so we read the columns as: full name, email${idCol !== -1 ? ", student ID" : ""}.`;
  return { rows, headerFound, columns: describe, tooMany };
}

/** Tidy and check one row on its own (no database). */
export function checkRow(r: ImportRow): CheckedRow {
  const { name, fixedCaps } = tidyName(r.fullName);
  const email = r.email.toLowerCase().replace(/\s+/g, "");
  const studentNumber = r.studentNumber.toUpperCase().replace(/\s+/g, "");
  const out: CheckedRow = { ...r, fullName: name, email, studentNumber, status: "ready", fixedCaps };
  if (name.length < 2) return { ...out, status: "problem", reason: "Name is missing" };
  if (name.length > 120) return { ...out, status: "problem", reason: "Name is too long" };
  if (!email) return { ...out, status: "problem", reason: "Email is missing" };
  if (!EMAIL_RE.test(email)) return { ...out, status: "problem", reason: "Email doesn't look right" };
  if (studentNumber && !STUDENT_ID_RE.test(studentNumber)) return { ...out, status: "problem", reason: "Student ID has unusual characters" };
  return out;
}

/** Check every row, then flag repeats of the same email or student ID within the file. */
export function checkRows(rows: ImportRow[]): CheckedRow[] {
  const checked = rows.map(checkRow);
  const seenEmail = new Map<string, number>();
  const seenId = new Map<string, number>();
  for (const r of checked) {
    if (r.status !== "ready") continue;
    const e = seenEmail.get(r.email);
    if (e) {
      r.status = "problem";
      r.reason = `Same email as line ${e}`;
      continue;
    }
    const s = r.studentNumber ? seenId.get(r.studentNumber) : undefined;
    if (s) {
      r.status = "problem";
      r.reason = `Same student ID as line ${s}`;
      continue;
    }
    seenEmail.set(r.email, r.line);
    if (r.studentNumber) seenId.set(r.studentNumber, r.line);
  }
  return checked;
}

/** Mark rows whose email or student ID already has an account. */
export function markExisting(rows: CheckedRow[], existingEmails: Set<string>, existingIds: Set<string>): CheckedRow[] {
  return rows.map((r) => {
    if (r.status !== "ready") return r;
    if (existingEmails.has(r.email)) return { ...r, status: "exists", reason: "Already has an account" };
    if (r.studentNumber && existingIds.has(r.studentNumber)) return { ...r, status: "exists", reason: "Student ID already registered" };
    return r;
  });
}
