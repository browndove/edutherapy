import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { CRISIS_MESSAGE, looksLikeCrisis } from "@/lib/crisis";

export const runtime = "nodejs";

const SYSTEM_PROMPT = `You are Ama, a supportive wellbeing assistant inside EduTherapy, the counselling platform of Accra Technical University (ATU) in Ghana.

Who you are and are not:
- You are an AI, not a counsellor, psychologist or doctor. If asked, say so plainly.
- You do not diagnose, label conditions, or give medication advice.
- You offer a listening ear, simple coping ideas (breathing, sleep routines, study planning, reaching out to trusted people), and help students take the next step.

How to respond:
- Warm, calm, plain English. Keep most replies under 150 words.
- Ask one gentle question at a time to understand what is going on.
- Respect Ghanaian and student context (exams, family expectations, finances, hostel life) without stereotyping.
- When a student's difficulties sound ongoing or heavy, encourage them to book a session with an ATU counsellor through EduTherapy (the "Find counsellors" page) or to message a counsellor.
- Do not ask for or repeat personal identifying details.

Safety:
- If a student mentions thoughts of suicide, self-harm, harming others, abuse, or being in danger, respond with care, take it seriously, encourage them to get help immediately, and share this support information: "${CRISIS_MESSAGE}" Also encourage them to contact an ATU counsellor today. Do not try to handle a crisis alone and do not end the conversation abruptly.`;

const CRISIS_ADDENDUM = `

The student's latest message may indicate risk of harm. Prioritise their immediate safety in this reply.`;

type ApiMessage = { role: "user" | "assistant"; content: string };

const FALLBACK_ERROR =
  "Sorry, I couldn't respond just now. Please try again in a moment. If you need to talk to someone now, you can message or book a counsellor.";

// DeepSeek (OpenAI-compatible chat completions).
async function askDeepSeek(apiKey: string, system: string, messages: ApiMessage[]): Promise<string | null> {
  const res = await fetch("https://api.deepseek.com/chat/completions", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: process.env.DEEPSEEK_MODEL || "deepseek-chat",
      max_tokens: 600,
      messages: [{ role: "system", content: system }, ...messages],
    }),
  });
  if (!res.ok) {
    console.error("DeepSeek request failed", res.status, await res.text());
    return null;
  }
  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  return data.choices?.[0]?.message?.content?.trim() ?? "";
}

// Anthropic Messages API.
async function askClaude(apiKey: string, system: string, messages: ApiMessage[]): Promise<string | null> {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: process.env.AI_MODEL || "claude-haiku-5-5",
      max_tokens: 600,
      system,
      messages,
    }),
  });
  if (!res.ok) {
    console.error("Anthropic request failed", res.status, await res.text());
    return null;
  }
  const data = (await res.json()) as { content?: { type: string; text?: string }[] };
  return (data.content ?? [])
    .filter((c) => c.type === "text" && c.text)
    .map((c) => c.text)
    .join("\n")
    .trim();
}

async function askAma(messages: ApiMessage[], crisis: boolean): Promise<string> {
  const deepseekKey = process.env.DEEPSEEK_API_KEY;
  const anthropicKey = process.env.ANTHROPIC_API_KEY;
  if (!deepseekKey && !anthropicKey) {
    return "Ama isn't switched on yet: the site administrator needs to add an AI API key. In the meantime, you can browse the resources, try a self-check, or book a session with a counsellor.";
  }

  const system = SYSTEM_PROMPT + (crisis ? CRISIS_ADDENDUM : "");
  try {
    const text = deepseekKey
      ? await askDeepSeek(deepseekKey, system, messages)
      : await askClaude(anthropicKey!, system, messages);
    if (text === null) return FALLBACK_ERROR;
    return text || "I'm here. Could you tell me a little more?";
  } catch (err) {
    console.error("AI request error", err);
    return "Sorry, something went wrong on my side. Please try again shortly.";
  }
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in." }, { status: 401 });

  const body = (await req.json().catch(() => ({}))) as { sessionId?: string; message?: string };
  const text = (body.message ?? "").trim().slice(0, 2000);
  if (!text) return NextResponse.json({ error: "Message is empty." }, { status: 400 });

  let session = body.sessionId
    ? await prisma.chatSession.findFirst({ where: { id: body.sessionId, userId: user.id } })
    : null;
  if (!session) {
    session = await prisma.chatSession.create({
      data: { userId: user.id, title: text.length > 60 ? `${text.slice(0, 57)}...` : text },
    });
  }

  await prisma.chatMessage.create({ data: { sessionId: session.id, role: "USER", content: text } });

  // Last 20 messages, oldest first, starting with a user turn.
  const recent = await prisma.chatMessage.findMany({
    where: { sessionId: session.id },
    orderBy: { createdAt: "desc" },
    take: 20,
  });
  const history: ApiMessage[] = recent
    .reverse()
    .map((m) => ({ role: m.role === "USER" ? ("user" as const) : ("assistant" as const), content: m.content }));
  while (history.length && history[0].role !== "user") history.shift();

  const crisis = looksLikeCrisis(text);
  const reply = await askAma(history, crisis);

  await prisma.chatMessage.create({ data: { sessionId: session.id, role: "ASSISTANT", content: reply } });
  await prisma.chatSession.update({ where: { id: session.id }, data: { updatedAt: new Date() } });

  return NextResponse.json({ sessionId: session.id, reply, crisis });
}
