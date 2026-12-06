"use server";

import { Prisma, type SessionType } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { logActivity } from "@/lib/audit";
import { str } from "@/lib/forms";
import { CANCEL_NOTICE_HOURS, SLOT_MINUTES, generateSlots, toDateKey, weekdayOf } from "@/lib/slots";
import type { FormState } from "@/lib/types";

const SESSION_TYPES: SessionType[] = ["IN_PERSON", "VIDEO", "PHONE"];

export async function bookAppointment(_prev: FormState, fd: FormData): Promise<FormState> {
  const student = await requireUser(["STUDENT"]);
  const counsellorId = str(fd, "counsellorId");
  const slot = str(fd, "slot");
  const sessionType = str(fd, "sessionType") as SessionType;
  const reason = str(fd, "reason").slice(0, 500);

  if (!slot) return { error: "Please choose a time." };
  const startsAt = new Date(slot);
  if (Number.isNaN(startsAt.getTime())) return { error: "That time is not valid." };
  if (!SESSION_TYPES.includes(sessionType)) return { error: "Please choose a session type." };

  const counsellor = await prisma.user.findFirst({
    where: { id: counsellorId, role: "COUNSELLOR", isActive: true },
    include: { counsellorProfile: true, availability: true },
  });
  if (!counsellor) return { error: "This counsellor is not available." };

  const profile = counsellor.counsellorProfile;
  const offered =
    (sessionType === "IN_PERSON" && (profile?.offersInPerson ?? true)) ||
    (sessionType === "VIDEO" && (profile?.offersVideo ?? true)) ||
    (sessionType === "PHONE" && (profile?.offersPhone ?? true));
  if (!offered) return { error: "This counsellor does not offer that session type." };

  // Re-check the slot against the counsellor's hours on the server.
  const dateKey = toDateKey(startsAt);
  const window = counsellor.availability.find((a) => a.weekday === weekdayOf(dateKey));
  const isOpenSlot = generateSlots(dateKey, window, []).some((s) => s.getTime() === startsAt.getTime());
  if (!isOpenSlot) return { error: "That time is outside the counsellor's hours. Please pick another slot." };
  const away = await prisma.timeOff.findUnique({ where: { counsellorId_day: { counsellorId, day: dateKey } } });
  if (away) return { error: `${counsellor.fullName} is away that day. Please pick another day.` };

  const endsAt = new Date(startsAt.getTime() + SLOT_MINUTES * 60 * 1000);

  try {
    // Serializable transaction prevents two people booking the same slot at the same moment.
    await prisma.$transaction(
      async (tx) => {
        const clash = await tx.appointment.findFirst({
          where: {
            status: "SCHEDULED",
            startsAt,
            OR: [{ counsellorId }, { studentId: student.id }],
          },
        });
        if (clash) throw new Error("SLOT_TAKEN");
        await tx.appointment.create({
          data: { studentId: student.id, counsellorId, startsAt, endsAt, sessionType, reason },
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  } catch {
    return { error: "Sorry, that slot has just been taken, or you already have a session then. Please choose another time." };
  }

  await logActivity(student.id, "Booked appointment", `${counsellor.fullName}, ${startsAt.toISOString()}`);
  revalidatePath("/appointments");
  redirect("/appointments?booked=1");
}

export async function cancelAppointment(fd: FormData) {
  const user = await requireUser();
  const id = str(fd, "id");
  const appt = await prisma.appointment.findUnique({ where: { id } });
  if (!appt || appt.status !== "SCHEDULED") return;

  const isStudent = appt.studentId === user.id;
  const isCounsellor = appt.counsellorId === user.id;
  const isAdmin = user.role === "ADMIN";
  if (!isStudent && !isCounsellor && !isAdmin) return;

  const hoursLeft = (appt.startsAt.getTime() - Date.now()) / (60 * 60 * 1000);
  if (isStudent && hoursLeft < CANCEL_NOTICE_HOURS) {
    redirect(`/appointments?error=late-cancel`);
  }

  await prisma.appointment.update({
    where: { id },
    data: { status: "CANCELLED", cancelledAt: new Date() },
  });
  await logActivity(user.id, "Cancelled appointment", id);
  revalidatePath("/appointments");
  revalidatePath(`/appointments/${id}`);
  revalidatePath("/admin/appointments");
}

export async function setAppointmentStatus(fd: FormData) {
  const user = await requireUser(["COUNSELLOR"]);
  const id = str(fd, "id");
  const status = str(fd, "status");
  if (status !== "COMPLETED" && status !== "NO_SHOW") return;

  const appt = await prisma.appointment.findUnique({ where: { id } });
  if (!appt || appt.counsellorId !== user.id || appt.status !== "SCHEDULED") return;

  await prisma.appointment.update({ where: { id }, data: { status } });
  await logActivity(user.id, `Marked appointment ${status === "COMPLETED" ? "completed" : "no-show"}`, id);
  revalidatePath(`/appointments/${id}`);
  revalidatePath("/appointments");
}

export async function setMeetingLink(fd: FormData) {
  const user = await requireUser(["COUNSELLOR"]);
  const id = str(fd, "id");
  const link = str(fd, "meetingLink");

  const appt = await prisma.appointment.findUnique({ where: { id } });
  if (!appt || appt.counsellorId !== user.id) return;
  if (link && !/^https:\/\/\S+$/.test(link)) redirect(`/appointments/${id}?error=link`);

  await prisma.appointment.update({ where: { id }, data: { meetingLink: link || null } });
  revalidatePath(`/appointments/${id}`);
  revalidatePath("/appointments");
}
