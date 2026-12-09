import { askAI, cleanLine } from "@/lib/ai";
import { moodByValue } from "@/lib/mood";

// AI-written wording for the daily check-in: a fresh question on each visit and a
// personal reply after the student picks a mood. No names or personal details are sent.

export type CheckInContext = {
  weekday: string; // "Monday"
  partOfDay: string; // "morning" | "afternoon" | "evening"
  /** Mood labels for the last few days, oldest first; null where they didn't check in. */
  recent: (string | null)[];
};

const VOICE = `You write short lines for the daily mood check-in of EduTherapy, the counselling app of Accra Technical University (ATU) in Ghana. The reader is a university student.
Style: warm, calm, plain English, natural and varied (never the same wording twice). No emojis, no hashtags, no quotation marks, no clichés like "Remember," or "It's okay to not be okay". Do not diagnose or mention medication. Respect Ghanaian student life (lectures, exams, hostel, family, money, trotro) without stereotyping.`;

function describeRecent(recent: (string | null)[]): string {
  const known = recent.filter(Boolean);
  if (known.length === 0) return "They have not checked in recently.";
  return `Their recent check-ins, oldest first (- means no check-in): ${recent.map((m) => m ?? "-").join(", ")}.`;
}

// A random angle per visit, so the question changes even at the same time of day.
const ANGLES = [
  "their energy level",
  "how their mind feels",
  "how the day or week is going so far",
  "how their body feels",
  "how their studies are sitting with them",
  "their mood in one word",
  "what kind of day it has been",
  "how they slept or rested",
  "how heavy or light things feel",
  "their heart right now",
];

/** One short check-in question, e.g. "How is this Monday morning treating you?" */
export async function aiCheckInQuestion(ctx: CheckInContext): Promise<string | null> {
  const text = await askAI(
    VOICE,
    [
      {
        role: "user",
        content: `It is ${ctx.weekday} ${ctx.partOfDay}. ${describeRecent(ctx.recent)}
Write ONE check-in question asking how they feel right now, from the angle of ${ANGLES[Math.floor(Math.random() * ANGLES.length)]}, 4 to 10 words, ending with a question mark. You may lightly reflect the day, time or their recent mood, but do not quote mood labels. Reply with the question only.`,
      },
    ],
    { maxTokens: 40, timeoutMs: 5000, temperature: 1 },
  );
  if (!text) return null;
  const line = cleanLine(text.split("\n")[0]);
  return line.endsWith("?") && line.length <= 80 ? line : null;
}

/** Two short sentences responding to the mood they just picked. */
export async function aiCheckInReply(ctx: CheckInContext, mood: number): Promise<string | null> {
  const picked = moodByValue(mood);
  if (!picked) return null;
  const struggling = mood === 1;
  const text = await askAI(
    VOICE,
    [
      {
        role: "user",
        content: `It is ${ctx.weekday} ${ctx.partOfDay}. ${describeRecent(ctx.recent)}
They just said they feel "${picked.label}" (scale: Struggling, Low, Okay, Good, Great).
Write a reply of at most 2 sentences and 45 words: acknowledge how they feel (mention a pattern only if their recent check-ins clearly show one), then offer one small, practical idea for the next hour.${
          struggling
            ? " They are struggling: be gentle, tell them they don't have to handle this alone, and encourage them to talk to an ATU counsellor today. Support contacts are shown just below your reply, so don't list phone numbers."
            : mood === 2
              ? " Gently mention that a short self-check below or a chat with a counsellor could help."
              : ""
        }
Reply with the message only.`,
      },
    ],
    { maxTokens: 120, timeoutMs: 8000, temperature: 1 },
  );
  if (!text) return null;
  const reply = cleanLine(text);
  return reply.length >= 10 && reply.length <= 400 ? reply : null;
}
