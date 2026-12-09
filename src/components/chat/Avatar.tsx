// Muted, earthy tones that sit well with the sage palette.
const COLOURS = ["#2f5a4e", "#4f7f6e", "#6f8551", "#a27a4b", "#7d6b94", "#56778a", "#ad6f58", "#5f7268"];

export function initials(name: string): string {
  const parts = name.replace(/^(dr|mr|mrs|ms|prof)\.?\s+/i, "").split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "?") + (parts[1]?.[0] ?? "")).toUpperCase();
}

function colourFor(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return COLOURS[h % COLOURS.length];
}

/**
 * Initials on a colour, with the user's profile photo drawn on top when they have one.
 * `seed` is the user's id. The photo is a CSS background, so a user without a photo (404)
 * just shows their initials, with no broken-image icon and no JavaScript.
 * `photo={false}` turns the photo off; `v` refreshes it after an upload.
 */
export function Avatar({
  name,
  seed,
  size = "",
  label,
  photo = true,
  v,
  className = "",
}: {
  name: string;
  seed?: string;
  size?: "" | "sm" | "md" | "lg" | "xl";
  label?: string;
  photo?: boolean;
  v?: string | number | null;
  className?: string;
}) {
  const src = photo && seed && !label ? `/api/avatar/${encodeURIComponent(seed)}${v ? `?v=${encodeURIComponent(String(v))}` : ""}` : null;
  return (
    <span
      className={`avatar${size ? ` avatar-${size}` : ""}${className ? ` ${className}` : ""}`}
      style={{ background: colourFor(seed ?? name) }}
      aria-hidden
    >
      {label ?? initials(name)}
      {src && <span className="avatar-photo" style={{ backgroundImage: `url("${src}")` }} />}
    </span>
  );
}
