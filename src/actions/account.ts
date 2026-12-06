"use server";

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { createSession, requireUser } from "@/lib/auth";
import { logActivity } from "@/lib/audit";
import { MIN_PASSWORD, type PasswordState } from "@/lib/passwords";

/** Change your own password. Other logins (other phones or laptops) are signed out; this one stays signed in. */
export async function changePassword(_prev: PasswordState, fd: FormData): Promise<PasswordState> {
  const user = await requireUser();
  const current = String(fd.get("current") ?? "");
  const next = String(fd.get("next") ?? "");
  const confirm = String(fd.get("confirm") ?? "");

  const errors: PasswordState["errors"] = {};
  if (!current) errors.current = "Enter your current password.";
  if (next.length < MIN_PASSWORD) errors.next = `Use at least ${MIN_PASSWORD} characters.`;
  else if (next === current) errors.next = "Choose a password that's different from the current one.";
  if (!errors.next && confirm !== next) errors.confirm = "The two new passwords don't match.";
  if (Object.keys(errors).length) return { errors };

  if (!(await bcrypt.compare(current, user.passwordHash))) {
    return { errors: { current: "That isn't your current password." } };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await bcrypt.hash(next, 10), passwordChangedAt: new Date(), mustChangePassword: false },
  });
  await createSession({ userId: user.id, role: user.role, name: user.fullName });
  await logActivity(user.id, "Changed password");
  return { ok: true, errors: {} };
}
