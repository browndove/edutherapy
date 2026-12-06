// Shared rules for the resource editor. Used by the server action (to validate)
// and by the editor in the browser (for counters, hints and the live preview).

export type ResourceType = "ARTICLE" | "VIDEO";
export type ResourceStatus = "publish" | "draft";

export type ResourceValues = {
  title: string;
  category: string;
  type: ResourceType;
  durationMinutes: string;
  summary: string;
  body: string;
  url: string;
  status: ResourceStatus;
};

export type ResourceField = keyof ResourceValues;
export type ResourceErrors = Partial<Record<ResourceField | "form", string>>;
export type ResourceFormState = { errors: ResourceErrors };

export const LIMITS = { title: 120, summary: 220, body: 20000, minutes: 180 } as const;
/** Summaries longer than this get cut off on the resource cards. */
export const SUMMARY_SWEET_SPOT = 140;

export function emptyResource(category: string): ResourceValues {
  return { title: "", category, type: "ARTICLE", durationMinutes: "5", summary: "", body: "", url: "", status: "publish" };
}

export function readResourceValues(fd: FormData): ResourceValues {
  const s = (k: string) => String(fd.get(k) ?? "").trim();
  return {
    title: s("title"),
    category: s("category"),
    type: s("type") === "VIDEO" ? "VIDEO" : "ARTICLE",
    durationMinutes: s("durationMinutes"),
    summary: s("summary").replace(/\s+/g, " "),
    body: String(fd.get("body") ?? "").replace(/\r\n/g, "\n").trim(),
    url: s("url"),
    status: s("status") === "draft" ? "draft" : "publish",
  };
}

export function wordCount(text: string): number {
  const words = text.trim().match(/\S+/g);
  return words ? words.length : 0;
}

export function paragraphCount(text: string): number {
  return text.split(/\n\s*\n/).filter((p) => p.trim()).length;
}

/** Reading time at an easy 200 words a minute, at least 1 minute. */
export function readingMinutes(text: string): number {
  return Math.max(1, Math.ceil(wordCount(text) / 200));
}

export function validateResource(v: ResourceValues, categories: readonly string[]): ResourceErrors {
  const e: ResourceErrors = {};
  if (v.title.length < 3) e.title = "Give the resource a title of at least 3 characters.";
  else if (v.title.length > LIMITS.title) e.title = `Keep the title under ${LIMITS.title} characters.`;

  if (!categories.includes(v.category)) e.category = "Choose a category.";

  const minutes = Number(v.durationMinutes);
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > LIMITS.minutes) e.durationMinutes = `Enter a whole number of minutes from 1 to ${LIMITS.minutes}.`;

  if (!v.summary) e.summary = "Add a one-sentence summary. Students see it on the card.";
  else if (v.summary.length > LIMITS.summary) e.summary = `Keep the summary under ${LIMITS.summary} characters.`;

  if (!v.body) e.body = v.type === "VIDEO" ? "Add a short description of what the video covers." : "Add the article text.";
  else if (v.body.length > LIMITS.body) e.body = "This is too long for one resource. Try splitting it into two.";

  if (v.url && !/^https:\/\/[^\s]+\.[^\s]+$/.test(v.url)) e.url = "Use a full link that starts with https://";
  else if (v.type === "VIDEO" && !v.url) e.url = "Videos need a link to where students can watch them.";

  return e;
}
