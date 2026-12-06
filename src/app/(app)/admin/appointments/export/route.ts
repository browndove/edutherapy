import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { logActivity } from "@/lib/audit";
import { SESSION_TYPE_LABEL, STATUS_LABEL, TIME_ZONE } from "@/lib/format";
import { apptOrder, apptWhere, parseApptFilters } from "@/lib/admin-appointments";

/** Wrap a value for CSV and stop spreadsheet apps from treating it as a formula. */
function cell(v: string | number | null | undefined): string {
  let s = v === null || v === undefined ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

const day = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" });
const time = new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, hour: "2-digit", minute: "2-digit", hour12: false });

/**
 * Download the appointments that match the page's filters as a CSV file.
 * Booking reasons and session notes are left out on purpose: they're private to the student and counsellor.
 */
export async function GET(req: Request) {
  const admin = await requireUser(["ADMIN"]);
  const sp = Object.fromEntries(new URL(req.url).searchParams.entries());
  const f = parseApptFilters(sp);
  const rows = await prisma.appointment.findMany({
    where: apptWhere(f),
    orderBy: apptOrder(f),
    include: {
      student: { select: { fullName: true, studentNumber: true } },
      counsellor: { select: { fullName: true } },
    },
    take: 10000,
  });

  const header = ["Date", "Time", "Student", "Student ID", "Counsellor", "Type", "Status", "Booked on", "Cancelled on"];
  const lines = rows.map((a) =>
    [
      day.format(a.startsAt),
      time.format(a.startsAt),
      a.student.fullName,
      a.student.studentNumber ?? "",
      a.counsellor.fullName,
      SESSION_TYPE_LABEL[a.sessionType] ?? a.sessionType,
      STATUS_LABEL[a.status] ?? a.status,
      day.format(a.createdAt),
      a.cancelledAt ? day.format(a.cancelledAt) : "",
    ]
      .map(cell)
      .join(","),
  );
  await logActivity(admin.id, "Exported appointments", `${rows.length} rows`);

  // The byte-order mark helps Excel open the file with the right character set.
  const body = "﻿" + [header.join(","), ...lines].join("\r\n") + "\r\n";
  const stamp = day.format(new Date());
  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="edutherapy-appointments-${stamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
