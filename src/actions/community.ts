"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { logActivity } from "@/lib/audit";
import { str } from "@/lib/forms";
import { looksLikeCrisis } from "@/lib/crisis";
import { COMMUNITY_TOPICS } from "@/lib/constants";
import type { FormState } from "@/lib/types";

/** A short title from the first line of a post (posts are written like tweets, without a title). */
function titleFrom(body: string): string {
  const first = body.split("\n").find((l) => l.trim())?.trim() ?? body;
  return first.length > 80 ? `${first.slice(0, 77).trimEnd()}...` : first;
}

export async function createThread(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const topic = str(fd, "topic");
  const body = str(fd, "body");
  const title = str(fd, "title") || titleFrom(body);

  if (!COMMUNITY_TOPICS.includes(topic)) return { error: "Please choose a topic." };
  if (body.length < 3 || body.length > 3000) return { error: "Posts can be 3 to 3,000 characters." };
  if (title.length > 120) return { error: "The title can be up to 120 characters." };

  const flagged = looksLikeCrisis(`${title} ${body}`);
  const thread = await prisma.thread.create({
    data: { authorId: user.id, topic, title, body, flagged },
  });
  await logActivity(user.id, flagged ? "Created thread (flagged for follow-up)" : "Created thread", thread.id);
  revalidatePath("/community");
  // If the post sounds like someone may be at risk, show them support straight away.
  if (flagged) redirect(`/community/${thread.id}?support=1`);
  return { ok: "Posted" };
}

export async function replyToThread(fd: FormData) {
  const user = await requireUser();
  const threadId = str(fd, "threadId");
  const body = str(fd, "body").slice(0, 2000);
  if (body.length < 2) return;

  const thread = await prisma.thread.findUnique({ where: { id: threadId } });
  if (!thread || thread.hidden) return;

  const flagged = looksLikeCrisis(body);
  await prisma.reply.create({ data: { threadId, authorId: user.id, body, flagged } });
  revalidatePath(`/community/${threadId}`);
  revalidatePath("/community");
  if (flagged) redirect(`/community/${threadId}?support=1`);
}

/** Like or unlike a post. Returns the new state so the heart can update instantly. */
export async function likePost(threadId: string): Promise<{ liked: boolean; count: number } | null> {
  const user = await requireUser();
  const thread = await prisma.thread.findUnique({ where: { id: threadId }, select: { hidden: true } });
  if (!thread || thread.hidden) return null;
  const key = { userId_threadId: { userId: user.id, threadId } };
  const existing = await prisma.threadLike.findUnique({ where: key });
  if (existing) await prisma.threadLike.delete({ where: key });
  else await prisma.threadLike.create({ data: { userId: user.id, threadId } });
  const count = await prisma.threadLike.count({ where: { threadId } });
  revalidatePath(`/community/${threadId}`);
  revalidatePath("/community");
  return { liked: !existing, count };
}

export async function toggleLike(fd: FormData) {
  const user = await requireUser();
  const threadId = str(fd, "threadId");
  const key = { userId_threadId: { userId: user.id, threadId } };
  const existing = await prisma.threadLike.findUnique({ where: key });
  if (existing) {
    await prisma.threadLike.delete({ where: key });
  } else {
    await prisma.threadLike.create({ data: { userId: user.id, threadId } });
  }
  revalidatePath(`/community/${threadId}`);
  revalidatePath("/community");
}

export async function reportPost(fd: FormData) {
  const user = await requireUser();
  const threadId = str(fd, "threadId") || null;
  const replyId = str(fd, "replyId") || null;
  const reason = str(fd, "reason").slice(0, 300) || "No reason given";
  if (!threadId && !replyId) return;

  await prisma.report.create({
    data: { reporterId: user.id, threadId: replyId ? null : threadId, replyId, reason },
  });
  await logActivity(user.id, "Reported a post", replyId ?? threadId ?? "");
  const back = threadId ?? (replyId ? (await prisma.reply.findUnique({ where: { id: replyId } }))?.threadId : null);
  if (back) redirect(`/community/${back}?reported=1`);
}

/** Counsellors and admins can clear a "flagged for follow-up" marker once they have acted on it. */
export async function markFlagReviewed(fd: FormData) {
  const user = await requireUser(["COUNSELLOR", "ADMIN"]);
  const kind = str(fd, "kind");
  const id = str(fd, "id");
  if (kind === "thread") {
    const t = await prisma.thread.update({ where: { id }, data: { flagged: false } });
    revalidatePath(`/community/${t.id}`);
  } else if (kind === "reply") {
    const r = await prisma.reply.update({ where: { id }, data: { flagged: false } });
    revalidatePath(`/community/${r.threadId}`);
  }
  await logActivity(user.id, "Reviewed flagged post", id);
  revalidatePath("/admin/moderation");
  revalidatePath("/dashboard");
}
