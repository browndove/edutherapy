"use server";

import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { str } from "@/lib/forms";
import { TOOLS, isToolKey, scoreTool } from "@/lib/screening";
import type { ScreeningState } from "@/lib/types";

export async function submitScreening(_prev: ScreeningState, fd: FormData): Promise<ScreeningState> {
  const toolKey = str(fd, "tool");
  if (!isToolKey(toolKey)) return { error: "Unknown questionnaire." };
  const tool = TOOLS[toolKey];

  const answers: number[] = [];
  for (let i = 0; i < tool.items.length; i++) {
    const v = Number(fd.get(`q${i}`));
    if (!Number.isInteger(v) || v < 0 || v > 3) return { error: "Please answer every question." };
    answers.push(v);
  }

  const { score, max, severity, riskFlag } = scoreTool(toolKey, answers);

  // Results are always stored for anonymous service statistics.
  // They are linked to the student's account only if they are logged in AND tick "save".
  const user = await getCurrentUser();
  const save = Boolean(user) && fd.get("save") === "on";
  await prisma.screeningResult.create({
    data: { instrument: toolKey, score, severity, riskFlag, userId: save && user ? user.id : null },
  });

  return { result: { tool: toolKey, score, max, severity, riskFlag, saved: save } };
}
