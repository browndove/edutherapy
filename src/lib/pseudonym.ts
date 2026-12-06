import { createHash } from "crypto";

const ADJECTIVES = [
  "Calm", "Quiet", "Brave", "Gentle", "Bright", "Kind", "Steady", "Hopeful",
  "Curious", "Patient", "Warm", "Bold", "Clever", "Honest", "Lively", "Sunny",
];
const NOUNS = [
  "Owl", "Heron", "Falcon", "Tortoise", "Antelope", "Dolphin", "Sparrow", "Lion",
  "Gazelle", "Kingfisher", "Elephant", "Hornbill", "Zebra", "Crane", "Leopard", "Weaver",
];

/**
 * A stable pseudonym per person per thread, so people can follow a conversation
 * without being identifiable across threads. The secret stops anyone recomputing it.
 */
export function pseudonym(userId: string, threadId: string): string {
  const h = createHash("sha256")
    .update(`${userId}:${threadId}:${process.env.AUTH_SECRET ?? ""}`)
    .digest();
  return `${ADJECTIVES[h[0] % ADJECTIVES.length]} ${NOUNS[h[1] % NOUNS.length]}`;
}
