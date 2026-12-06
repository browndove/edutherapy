"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { createSession, destroySession, getSession } from "@/lib/auth";
import { logActivity } from "@/lib/audit";
import { safeNext, str } from "@/lib/forms";
import type { FormState } from "@/lib/types";

export async function signup(_prev: FormState, fd: FormData): Promise<FormState> {
  const fullName = str(fd, "fullName");
  const email = str(fd, "email").toLowerCase();
  const studentNumber = str(fd, "studentNumber");
  const password = String(fd.get("password") ?? "");
  const consent = fd.get("consent") === "on";

  if (fullName.length < 2) return { error: "Please enter your name." };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "Please enter a valid email address." };
  if (password.length < 8) return { error: "Your password must be at least 8 characters." };
  if (!consent) return { error: "Please confirm you have read how your data is used." };

  const existing = await prisma.user.findUnique({ where: { email } });

  // Students added from the university list activate their account here by choosing a password.
  if (existing && existing.role === "STUDENT" && !existing.passwordHash) {
    const given = studentNumber.toUpperCase().replace(/\s+/g, "");
    if (existing.studentNumber && given !== existing.studentNumber) {
      return { error: "That student ID doesn't match the university list for this email. Check it, or contact the Counselling Unit." };
    }
    if (!existing.isActive) return { error: "This account has been deactivated. Please contact the Counselling Unit." };
    const user = await prisma.user.update({
      where: { id: existing.id },
      data: {
        passwordHash: await bcrypt.hash(password, 10),
        passwordChangedAt: new Date(),
        studentNumber: existing.studentNumber ?? (given || null),
      },
    });
    await createSession({ userId: user.id, role: user.role, name: user.fullName });
    await logActivity(user.id, "Activated imported account");
    redirect("/dashboard?welcome=1");
  }
  if (existing) return { error: "An account with this email already exists. Try logging in." };

  const user = await prisma.user.create({
    data: {
      fullName,
      email,
      studentNumber: studentNumber || null,
      passwordHash: await bcrypt.hash(password, 10),
      role: "STUDENT",
    },
  });
  await createSession({ userId: user.id, role: user.role, name: user.fullName });
  await logActivity(user.id, "Signed up");
  redirect("/dashboard");
}

export async function login(_prev: FormState, fd: FormData): Promise<FormState> {
  const email = str(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  const next = safeNext(str(fd, "next"));

  const user = await prisma.user.findUnique({ where: { email } });
  if (user && !user.passwordHash) {
    return { error: "Your account is ready but not activated yet. Choose Create account and use this email and your student ID to set your password." };
  }
  const ok = user ? await bcrypt.compare(password, user.passwordHash) : false;
  if (!user || !ok) return { error: "Email or password is incorrect." };
  if (!user.isActive) return { error: "This account has been deactivated. Please contact the Counselling Unit." };

  await createSession({ userId: user.id, role: user.role, name: user.fullName });
  await logActivity(user.id, "Logged in");
  redirect(next);
}

export async function logout() {
  const session = await getSession();
  if (session) await logActivity(session.userId, "Logged out");
  await destroySession();
  redirect("/");
}

/** Sign out and go straight to the login page, ready for a different account. */
export async function switchAccount() {
  const session = await getSession();
  if (session) await logActivity(session.userId, "Logged out");
  await destroySession();
  redirect("/login");
}
