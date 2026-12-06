"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { logActivity } from "@/lib/audit";
import { str } from "@/lib/forms";
import { MIN_PASSWORD, generateTempPassword, type TempPasswordState } from "@/lib/passwords";

/** Create a counsellor account. Returns field errors (the form keeps what was typed), or the login details to share once. */
export async function createCounsellor(_prev: TempPasswordState, fd: FormData): Promise<TempPasswordState> {
  const admin = await requireUser(["ADMIN"]);
  const fullName = str(fd, "fullName").replace(/\s+/g, " ");
  const email = str(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "").trim();
  const specialization = str(fd, "specialization").slice(0, 200);
  const yearsRaw = str(fd, "yearsExperience");
  const years = yearsRaw === "" ? 0 : Number(yearsRaw);

  const errors: TempPasswordState["errors"] = {};
  if (fullName.length < 2) errors.fullName = "Enter the counsellor's full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Enter a valid email address.";
  if (password.length < MIN_PASSWORD) errors.password = `Use at least ${MIN_PASSWORD} characters, or press Generate.`;
  if (!Number.isInteger(years) || years < 0 || years > 60) errors.yearsExperience = "Enter a whole number of years (0 to 60).";
  if (!errors.email && (await prisma.user.findUnique({ where: { email } }))) errors.email = "An account with this email already exists.";
  if (Object.keys(errors).length) return { errors };

  const user = await prisma.user.create({
    data: {
      fullName,
      email,
      role: "COUNSELLOR",
      passwordHash: await bcrypt.hash(password, 10),
      mustChangePassword: true,
      counsellorProfile: { create: { specialization, yearsExperience: years } },
      // Default hours: Monday to Friday, 09:00 to 17:00. The counsellor can change these.
      availability: {
        create: [1, 2, 3, 4, 5].map((weekday) => ({ weekday, startTime: "09:00", endTime: "17:00" })),
      },
    },
  });
  await logActivity(admin.id, "Created counsellor account", user.email);
  revalidatePath("/admin/users");
  revalidatePath("/counsellors");
  return { errors: {}, created: { name: fullName, email, password } };
}

/** Give a user a new temporary password (shown to the admin once). Their other logins are signed out. */
export async function resetPassword(_prev: TempPasswordState, fd: FormData): Promise<TempPasswordState> {
  const admin = await requireUser(["ADMIN"]);
  const id = str(fd, "id");
  if (id === admin.id) return { errors: { form: "Change your own password from your Account page." } };
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) return { errors: { form: "This account no longer exists." } };

  const password = generateTempPassword();
  await prisma.user.update({
    where: { id },
    data: { passwordHash: await bcrypt.hash(password, 10), mustChangePassword: true, passwordChangedAt: new Date() },
  });
  await logActivity(admin.id, "Reset password", user.email);
  return { errors: {}, created: { name: user.fullName, email: user.email, password } };
}

/**
 * Activate or deactivate an account. Deactivated users are signed out straight away.
 * For counsellors, the admin can also cancel their upcoming sessions in the same step.
 */
export async function setUserActive(fd: FormData) {
  const admin = await requireUser(["ADMIN"]);
  const id = str(fd, "id");
  const isActive = str(fd, "isActive") === "true";
  if (id === admin.id) return; // admins cannot lock themselves out

  const user = await prisma.user.update({ where: { id }, data: { isActive } });
  let cancelled = 0;
  if (!isActive && user.role === "COUNSELLOR" && str(fd, "cancelUpcoming") === "yes") {
    const res = await prisma.appointment.updateMany({
      where: { counsellorId: id, status: "SCHEDULED", startsAt: { gte: new Date() } },
      data: { status: "CANCELLED", cancelledAt: new Date() },
    });
    cancelled = res.count;
  }
  await logActivity(
    admin.id,
    isActive ? "Activated user" : "Deactivated user",
    cancelled ? `${user.email} (cancelled ${cancelled} upcoming session${cancelled === 1 ? "" : "s"})` : user.email,
  );
  revalidatePath("/admin/users");
  revalidatePath("/admin/appointments");
  revalidatePath("/counsellors");
}

/** Hide or restore a community post. Hiding also closes any open reports about it. */
export async function setPostHidden(fd: FormData) {
  const admin = await requireUser(["ADMIN"]);
  const kind = str(fd, "kind");
  const id = str(fd, "id");
  const hidden = str(fd, "hidden") === "true";

  if (kind === "thread") {
    await prisma.thread.update({ where: { id }, data: { hidden } });
  } else if (kind === "reply") {
    await prisma.reply.update({ where: { id }, data: { hidden } });
  } else {
    return;
  }
  let closed = 0;
  if (hidden) {
    const res = await prisma.report.updateMany({
      where: { resolved: false, ...(kind === "thread" ? { threadId: id, replyId: null } : { replyId: id }) },
      data: { resolved: true },
    });
    closed = res.count;
  }
  await logActivity(admin.id, hidden ? `Hid ${kind}` : `Restored ${kind}`, closed ? `${id} (closed ${closed} report${closed === 1 ? "" : "s"})` : id);
  revalidatePath("/admin/moderation");
  revalidatePath("/admin", "layout");
  revalidatePath("/community", "layout");
}

/** Close the reports about one post without hiding it (the post was fine). */
export async function resolveReport(fd: FormData) {
  const admin = await requireUser(["ADMIN"]);
  const kind = str(fd, "kind");
  const postId = str(fd, "postId");
  const id = str(fd, "id");
  const where =
    kind === "thread" && postId
      ? { resolved: false, threadId: postId, replyId: null }
      : kind === "reply" && postId
        ? { resolved: false, replyId: postId }
        : { id };
  const res = await prisma.report.updateMany({ where, data: { resolved: true } });
  await logActivity(admin.id, "Dismissed report", `${postId || id} (${res.count} report${res.count === 1 ? "" : "s"})`);
  revalidatePath("/admin/moderation");
  revalidatePath("/admin", "layout");
}
