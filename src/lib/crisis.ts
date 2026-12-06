// Simple keyword check used to show support information and flag posts for counsellor follow-up.
// It will miss things and over-match some phrases; it supports human review, it does not replace it.

const PATTERNS: RegExp[] = [
  /\bsuicid/i,
  /\bkill(ing)?\s+my\s?self\b/i,
  /\bend(ing)?\s+(it\s+all|my\s+life)\b/i,
  /\bwant(ed)?\s+to\s+die\b/i,
  /\bself[-\s]?harm/i,
  /\bhurt(ing)?\s+my\s?self\b/i,
  /\bcut(ting)?\s+my\s?self\b/i,
  /\bno\s+reason\s+to\s+live\b/i,
  /\bbetter\s+off\s+dead\b/i,
  /\btake\s+my\s+(own\s+)?life\b/i,
];

export function looksLikeCrisis(text: string): boolean {
  return PATTERNS.some((p) => p.test(text));
}

// Confirm these contacts with the ATU Counselling Unit before going live,
// and set NEXT_PUBLIC_CRISIS_MESSAGE to the agreed wording.
export const CRISIS_MESSAGE =
  process.env.NEXT_PUBLIC_CRISIS_MESSAGE ||
  "If you are in danger or thinking about ending your life, please get help right now: call 112 (Ghana emergency services), go to the nearest hospital, or go to the ATU Counselling Unit. You do not have to deal with this alone.";
