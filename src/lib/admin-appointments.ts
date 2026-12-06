import type { AppointmentStatus, Prisma } from "@prisma/client";

export const STATUSES: AppointmentStatus[] = ["SCHEDULED", "COMPLETED", "CANCELLED", "NO_SHOW"];
export type When = "upcoming" | "past" | "all";

export type ApptFilters = { when: When; status?: AppointmentStatus; counsellor?: string; q: string; page: number };

/** Read the admin appointment filters from the URL. Defaults to upcoming sessions. */
export function parseApptFilters(sp: Record<string, string | undefined>): ApptFilters {
  const when: When = sp.when === "past" || sp.when === "all" ? sp.when : "upcoming";
  return {
    when,
    status: STATUSES.find((s) => s === sp.status),
    counsellor: sp.counsellor || undefined,
    q: (sp.q ?? "").trim().slice(0, 80),
    page: Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1),
  };
}

export function apptWhere(f: ApptFilters, now = new Date()): Prisma.AppointmentWhereInput {
  return {
    ...(f.when === "upcoming" ? { startsAt: { gte: now } } : f.when === "past" ? { startsAt: { lt: now } } : {}),
    ...(f.status ? { status: f.status } : {}),
    ...(f.counsellor ? { counsellorId: f.counsellor } : {}),
    ...(f.q
      ? {
          student: {
            OR: [
              { fullName: { contains: f.q, mode: "insensitive" } },
              { studentNumber: { contains: f.q, mode: "insensitive" } },
              { email: { contains: f.q, mode: "insensitive" } },
            ],
          },
        }
      : {}),
  };
}

/** Upcoming sessions read soonest first; past and all-time lists read newest first. */
export function apptOrder(f: ApptFilters): Prisma.AppointmentOrderByWithRelationInput {
  return { startsAt: f.when === "upcoming" ? "asc" : "desc" };
}

export function apptQuery(f: ApptFilters, over: Partial<ApptFilters> = {}): string {
  const n = { ...f, page: 1, ...over };
  const p = new URLSearchParams();
  if (n.when !== "upcoming") p.set("when", n.when);
  if (n.status) p.set("status", n.status);
  if (n.counsellor) p.set("counsellor", n.counsellor);
  if (n.q) p.set("q", n.q);
  if (n.page > 1) p.set("page", String(n.page));
  const s = p.toString();
  return s ? `?${s}` : "";
}
