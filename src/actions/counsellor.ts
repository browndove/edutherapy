"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { logActivity } from "@/lib/audit";
import { str } from "@/lib/forms";
import { dayRange, isValidHM } from "@/lib/slots";
import { toDayKeyAccra } from "@/lib/chat-format";
import type { TimeOffState } from "@/lib/types";

export async function saveAvailability(fd: FormData) {
  const user = await requireUser(["COUNSELLOR"]);

  const rows: { weekday: number; startTime: string; endTime: string }[] = [];
  for (let d = 0; d < 7; d++) {
    if (fd.get(`enabled_${d}`) !== "on") continue;
    const startTime = str(fd, `start_${d}`);
    const endTime = str(fd, `end_${d}`);
    if (!isValidHM(startTime) || !isValidHM(endTime) || startTime >= endTime) {
      redirect("/availability?error=hours");
    }
    rows.push({ weekday: d, startTime, endTime });
  }

  await prisma.$transaction([
    prisma.availability.deleteMany({ where: { counsellorId: user.id } }),
    prisma.availability.createMany({ data: rows.map((r) => ({ ...r, counsellorId: user.id })) }),
  ]);
  await logActivity(user.id, "Updated availability");
  revalidatePath("/availability");
  redirect("/availability?saved=hours");
}

export async function saveCounsellorProfile(fd: FormData) {
  const user = await requireUser(["COUNSELLOR"]);
  const years = Number.parseInt(str(fd, "yearsExperience"), 10);
  const data = {
    specialization: str(fd, "specialization").slice(0, 200),
    bio: str(fd, "bio").slice(0, 1000),
    officeLocation: str(fd, "officeLocation").slice(0, 200),
    yearsExperience: Number.isFinite(years) && years >= 0 && years < 70 ? years : 0,
    offersInPerson: fd.get("offersInPerson") === "on",
    offersVideo: fd.get("offersVideo") === "on",
    offersPhone: fd.get("offersPhone") === "on",
  };
  if (!data.offersInPerson && !data.offersVideo && !data.offersPhone) {
    redirect("/availability?error=types");
  }

  await prisma.counsellorProfile.upsert({
    where: { userId: user.id },
    update: data,
    create: { userId: user.id, ...data },
  });
  revalidatePath("/availability");
  revalidatePath("/counsellors");
  redirect("/availability?saved=profile");
}

export async function addSessionNote(fd: FormData) {
  const user = await requireUser(["COUNSELLOR"]);
  const appointmentId = str(fd, "appointmentId");
  const content = str(fd, "content").slice(0, 5000);
  if (!content) return;

  const appt = await prisma.appointment.findUnique({ where: { id: appointmentId } });
  if (!appt || appt.counsellorId !== user.id) return;

  await prisma.sessionNote.create({ data: { appointmentId, authorId: user.id, content } });
  revalidatePath(`/appointments/${appointmentId}`);
}

/** Correct a session note. The note is marked as edited so the record stays honest. */
export async function updateSessionNote(fd: FormData) {
  const user = await requireUser(["COUNSELLOR"]);
  const id = str(fd, "id");
  const content = str(fd, "content").slice(0, 5000);
  if (!content) return;
  const note = await prisma.sessionNote.findUnique({ where: { id } });
  if (!note || note.authorId !== user.id) return;
  await prisma.sessionNote.update({ where: { id }, data: { content, editedAt: new Date() } });
  revalidatePath(`/appointments/${note.appointmentId}`);
}

/** Block a day off (leave, illness, training). Students can't book that day. Existing bookings are listed for the counsellor to handle. */
export async function addTimeOff(_prev: TimeOffState, fd: FormData): Promise<TimeOffState> {
  const user = await requireUser(["COUNSELLOR"]);
  const day = str(fd, "day");
  const note = str(fd, "note").slice(0, 120);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return { error: "Choose a date." };
  const today = toDayKeyAccra(new Date());
  if (day < today) return { error: "That date has already passed." };
  const limit = toDayKeyAccra(new Date(Date.now() + 365 * 24 * 60 * 60 * 1000));
  if (day > limit) return { error: "Choose a date within the next year." };

  await prisma.timeOff.upsert({
    where: { counsellorId_day: { counsellorId: user.id, day } },
    update: { note },
    create: { counsellorId: user.id, day, note },
  });
  const range = dayRange(day);
  const clashes = await prisma.appointment.count({ where: { counsellorId: user.id, status: "SCHEDULED", startsAt: range } });
  await logActivity(user.id, "Added time off", day);
  revalidatePath("/availability");
  revalidatePath("/counsellors");
  revalidatePath("/book", "layout");
  return { ok: true, day, clashes };
}

export async function removeTimeOff(fd: FormData) {
  const user = await requireUser(["COUNSELLOR"]);
  const id = str(fd, "id");
  const t = await prisma.timeOff.findUnique({ where: { id } });
  if (!t || t.counsellorId !== user.id) return;
  await prisma.timeOff.delete({ where: { id } });
  await logActivity(user.id, "Removed time off", t.day);
  revalidatePath("/availability");
  revalidatePath("/book", "layout");
}
