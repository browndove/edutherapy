"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { logActivity } from "@/lib/audit";
import { IMPORT_BATCH, checkRows, type ImportBatchResult, type ImportRow } from "@/lib/student-import";

/** Which of these emails and student IDs already belong to an account. Called in chunks by the import page. */
export async function findExistingStudents(emails: string[], studentIds: string[]): Promise<{ emails: string[]; studentIds: string[] }> {
  await requireUser(["ADMIN"]);
  const e = emails.slice(0, 2000).map((x) => x.toLowerCase());
  const s = studentIds.slice(0, 2000).filter(Boolean);
  if (!e.length && !s.length) return { emails: [], studentIds: [] };
  const found = await prisma.user.findMany({
    where: { OR: [...(e.length ? [{ email: { in: e } }] : []), ...(s.length ? [{ studentNumber: { in: s } }] : [])] },
    select: { email: true, studentNumber: true },
  });
  return {
    emails: found.map((f) => f.email),
    studentIds: found.map((f) => f.studentNumber).filter((x): x is string => Boolean(x)),
  };
}

/**
 * Create student accounts for one batch of rows. Every row is checked again here.
 * Accounts start "not activated": no password until the student activates on the sign-up page.
 */
export async function importStudentBatch(rows: ImportRow[], isFirstBatch: boolean, totalRows: number): Promise<ImportBatchResult> {
  const admin = await requireUser(["ADMIN"]);
  if (!Array.isArray(rows) || rows.length === 0) return { created: 0, skipped: [] };
  if (rows.length > IMPORT_BATCH) return { created: 0, skipped: [], error: `Send at most ${IMPORT_BATCH} rows at a time.` };

  const checked = checkRows(
    rows.map((r) => ({
      line: Number(r.line) || 0,
      fullName: String(r.fullName ?? ""),
      email: String(r.email ?? ""),
      studentNumber: String(r.studentNumber ?? ""),
    })),
  );
  const skipped: ImportBatchResult["skipped"] = checked
    .filter((r) => r.status !== "ready")
    .map((r) => ({ line: r.line, email: r.email, reason: r.reason ?? "Not valid" }));
  const ready = checked.filter((r) => r.status === "ready");

  // Skip anyone who already has an account (by email or student ID).
  const existing = await prisma.user.findMany({
    where: {
      OR: [
        { email: { in: ready.map((r) => r.email) } },
        { studentNumber: { in: ready.map((r) => r.studentNumber).filter(Boolean) } },
      ],
    },
    select: { email: true, studentNumber: true },
  });
  const takenEmails = new Set(existing.map((u) => u.email));
  const takenIds = new Set(existing.map((u) => u.studentNumber).filter(Boolean));
  const toCreate = ready.filter((r) => {
    if (takenEmails.has(r.email)) {
      skipped.push({ line: r.line, email: r.email, reason: "Already has an account" });
      return false;
    }
    if (r.studentNumber && takenIds.has(r.studentNumber)) {
      skipped.push({ line: r.line, email: r.email, reason: "Student ID already registered" });
      return false;
    }
    return true;
  });

  const now = new Date();
  const res = await prisma.user.createMany({
    data: toCreate.map((r) => ({
      fullName: r.fullName,
      email: r.email,
      studentNumber: r.studentNumber || null,
      role: "STUDENT" as const,
      passwordHash: "",
      importedAt: now,
    })),
    skipDuplicates: true, // a student who signed up a moment ago is skipped, not an error
  });
  if (res.count < toCreate.length) {
    const made = new Set((await prisma.user.findMany({ where: { email: { in: toCreate.map((r) => r.email) }, importedAt: now }, select: { email: true } })).map((u) => u.email));
    for (const r of toCreate) if (!made.has(r.email)) skipped.push({ line: r.line, email: r.email, reason: "Already has an account" });
  }

  if (isFirstBatch) await logActivity(admin.id, "Started student import", `${totalRows} rows`);
  await logActivity(admin.id, "Imported students", `${res.count} created, ${skipped.length} skipped`);
  revalidatePath("/admin/users");
  revalidatePath("/admin");
  return { created: res.count, skipped: skipped.sort((a, b) => a.line - b.line) };
}
