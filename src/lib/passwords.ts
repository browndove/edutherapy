// Readable temporary passwords, e.g. "lagoon-mango-4821". Works on the server and in the browser.
const WORDS = [
  "mango", "river", "cocoa", "palm", "harbour", "kente", "breeze", "lagoon", "sunrise", "forest",
  "pebble", "meadow", "baobab", "coral", "savanna", "lantern", "garden", "hillside", "maple", "ocean",
  "willow", "amber", "cedar", "valley",
];

function randomInt(max: number): number {
  const buf = new Uint32Array(1);
  globalThis.crypto.getRandomValues(buf);
  return buf[0] % max;
}

export function generateTempPassword(): string {
  const a = WORDS[randomInt(WORDS.length)];
  let b = WORDS[randomInt(WORDS.length)];
  while (b === a) b = WORDS[randomInt(WORDS.length)];
  const n = String(1000 + randomInt(9000));
  return `${a}-${b}-${n}`;
}

export const MIN_PASSWORD = 8;

export type PasswordState = { ok?: boolean; errors: Partial<Record<"current" | "next" | "confirm" | "form", string>> };

/** Result of creating a counsellor or resetting a password: the temporary password is shown to the admin once. */
export type TempPasswordState = {
  errors: Partial<Record<"fullName" | "email" | "password" | "specialization" | "yearsExperience" | "form", string>>;
  created?: { name: string; email: string; password: string };
};
