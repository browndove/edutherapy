/** Read a trimmed string field from FormData. */
export function str(fd: FormData, key: string): string {
  return String(fd.get(key) ?? "").trim();
}

/** Only allow internal redirect targets like "/appointments". */
export function safeNext(next: string | null | undefined, fallback = "/dashboard"): string {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return fallback;
  return next;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
