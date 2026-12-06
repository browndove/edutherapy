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

export function Avatar({
  name,
  seed,
  size = "",
  label,
}: {
  name: string;
  seed?: string;
  size?: "" | "sm" | "md";
  label?: string;
}) {
  return (
    <span
      className={`avatar${size ? ` avatar-${size}` : ""}`}
      style={{ background: colourFor(seed ?? name) }}
      aria-hidden
    >
      {label ?? initials(name)}
    </span>
  );
}
