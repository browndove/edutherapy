// Daily mood check-in options and reflections for the self-check page.

export const MOODS = [
  { value: 1, label: "Struggling", note: "Thank you for being honest. You don't have to carry this alone. A counsellor can help, and support contacts are below." },
  { value: 2, label: "Low", note: "Low days happen. A short self-check or a chat with a counsellor might help you make sense of it." },
  { value: 3, label: "Okay", note: "Somewhere in the middle. A few minutes of reflection can help you notice what you need." },
  { value: 4, label: "Good", note: "Good to hear. Keep doing what's helping you." },
  { value: 5, label: "Great", note: "Lovely. Take a moment to notice what made today feel this way." },
] as const;

export function moodByValue(v: number | null | undefined) {
  return MOODS.find((m) => m.value === v) ?? null;
}

// Original short reflections (not quotations), one shown per day.
export const REFLECTIONS = [
  "Small steps still move you forward. Rest is part of the work.",
  "You can be proud of how far you've come and still want to grow.",
  "Asking for help is a skill, not a weakness.",
  "One deadline at a time. One breath at a time.",
  "Your worth is not measured by a single grade.",
  "Notice one thing that went right today, however small.",
  "It is okay to pause before you answer, decide or reply.",
];

export function reflectionFor(dayKey: string): string {
  let h = 0;
  for (const ch of dayKey) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return REFLECTIONS[h % REFLECTIONS.length];
}
