// EduTherapy "glass" icon set: original icons drawn for this app.
// Each icon is two layers: a deep-green gradient shape behind, and a frosted translucent
// shape in front with a light edge, plus a soft shadow. The gradients live once in
// <GlassDefs /> (rendered in the root layout) and are shared by every icon.
import type { ReactNode } from "react";

export type GlassName =
  | "home" | "find" | "calendar" | "messages" | "sparkle" | "community" | "book" | "bookmark"
  | "clipboard" | "clock" | "users" | "files" | "shield" | "notebook" | "logout" | "heart"
  | "wind" | "lock" | "sprout" | "video" | "pin" | "phone" | "bell" | "trophy";

type Parts = { back: ReactNode; front: ReactNode; detail?: (c: string) => ReactNode };

const ICONS: Record<GlassName, Parts> = {
  home: {
    back: <path d="M2.8 10.6 11.2 3.6a1.3 1.3 0 0 1 1.6 0l8.4 7v8.6a2.3 2.3 0 0 1-2.3 2.3H5.1a2.3 2.3 0 0 1-2.3-2.3Z" />,
    front: <path d="M12 21.9c-.4 0-.7-.1-1-.3C7.8 19.4 6.6 17.6 6.6 15.6a2.9 2.9 0 0 1 5.4-1.5 2.9 2.9 0 0 1 5.4 1.5c0 2-1.2 3.8-4.4 6-.3.2-.6.3-1 .3Z" />,
  },
  find: {
    back: (
      <>
        <circle cx="9.5" cy="7.5" r="4" />
        <path d="M2.5 20.2a7 7 0 0 1 13.4-2.8 6 6 0 0 0-1.6 4.1H3.8a1.3 1.3 0 0 1-1.3-1.3Z" />
      </>
    ),
    front: <circle cx="17" cy="16.5" r="4.6" />,
    detail: (c) => <path d="m20.4 19.9 1.8 1.8" stroke={c} strokeWidth={2} strokeLinecap="round" />,
  },
  calendar: {
    back: (
      <>
        <rect x="2.8" y="4.2" width="18.4" height="17" rx="3.4" />
        <rect x="6.8" y="2" width="2.4" height="5" rx="1.2" />
        <rect x="14.8" y="2" width="2.4" height="5" rx="1.2" />
      </>
    ),
    front: <rect x="2.8" y="9.4" width="18.4" height="11.8" rx="3.4" />,
    detail: (c) => <path d="m8.8 15.3 2.2 2.2 4.4-4.4" fill="none" stroke={c} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />,
  },
  messages: {
    back: <path d="M6 3h8.5A4 4 0 0 1 18.5 7v3.5a4 4 0 0 1-4 4H9l-3.6 2.8c-.5.4-1.1 0-1.1-.6v-2.4A4 4 0 0 1 2 10.5V7a4 4 0 0 1 4-4Z" />,
    front: <path d="M11.5 9.5H18a4 4 0 0 1 4 4V17a4 4 0 0 1-2.3 3.6v2c0 .6-.6.9-1.1.6L15.5 21h-4a4 4 0 0 1-4-4v-3.5a4 4 0 0 1 4-4Z" />,
    detail: (c) => (
      <>
        <circle cx="12" cy="15.3" r="1" fill={c} />
        <circle cx="14.8" cy="15.3" r="1" fill={c} />
        <circle cx="17.6" cy="15.3" r="1" fill={c} />
      </>
    ),
  },
  sparkle: {
    back: <path d="M10 2.5c.4 0 .7.3.8.6l1.1 3.9a4.6 4.6 0 0 0 3.2 3.2l3.9 1.1a.8.8 0 0 1 0 1.6L15.1 14a4.6 4.6 0 0 0-3.2 3.2l-1.1 3.9a.8.8 0 0 1-1.6 0L8.1 17.2A4.6 4.6 0 0 0 4.9 14L1 12.9a.8.8 0 0 1 0-1.6l3.9-1.1a4.6 4.6 0 0 0 3.2-3.2L9.2 3.1c.1-.3.4-.6.8-.6Z" />,
    front: <path d="M18.5 1.8c.3 0 .5.2.6.4l.5 1.7a2.3 2.3 0 0 0 1.6 1.6l1.7.5a.6.6 0 0 1 0 1.2l-1.7.5a2.3 2.3 0 0 0-1.6 1.6l-.5 1.7a.6.6 0 0 1-1.2 0l-.5-1.7a2.3 2.3 0 0 0-1.6-1.6l-1.7-.5a.6.6 0 0 1 0-1.2l1.7-.5a2.3 2.3 0 0 0 1.6-1.6l.5-1.7c.1-.2.3-.4.6-.4Z" />,
  },
  community: {
    back: (
      <>
        <circle cx="16.4" cy="7.2" r="3.4" />
        <path d="M10.6 19.6a6 6 0 0 1 11.6-2.2c.2.5-.2 1.2-.8 1.2h-4.1l-.4 1Z" />
      </>
    ),
    front: (
      <>
        <circle cx="8.6" cy="9.2" r="3.9" />
        <path d="M2 20.6a6.6 6.6 0 0 1 13.2 0c0 .7-.5 1.2-1.2 1.2H3.2c-.7 0-1.2-.5-1.2-1.2Z" />
      </>
    ),
  },
  book: {
    back: <path d="M2 5.4c0-.6.4-1.1 1-1.2 3.2-.6 6.2 0 9 1.9V20.6c-2.8-1.8-5.8-2.4-9-1.8-.5.1-1-.3-1-.8Z" />,
    front: <path d="M22 5.4c0-.6-.4-1.1-1-1.2-3.2-.6-6.2 0-9 1.9V20.6c2.8-1.8 5.8-2.4 9-1.8.5.1 1-.3 1-.8Z" />,
    detail: (c) => (
      <>
        <path d="M14.6 9.2c1.5-.6 3-.8 4.6-.6M14.6 12.4c1.5-.6 3-.8 4.6-.6" fill="none" stroke={c} strokeWidth={1.4} strokeLinecap="round" />
      </>
    ),
  },
  bookmark: {
    back: <path d="M6.4 2.5h11.2c1 0 1.9.8 1.9 1.9v16.3c0 .7-.8 1.1-1.4.7L12 17.6l-6.1 3.8c-.6.4-1.4 0-1.4-.7V4.4c0-1.1.9-1.9 1.9-1.9Z" />,
    front: <path d="M12 15.6c-.3 0-.5-.1-.7-.2-2.4-1.6-3.3-3-3.3-4.5a2.2 2.2 0 0 1 4-1.2 2.2 2.2 0 0 1 4 1.2c0 1.5-.9 2.9-3.3 4.5-.2.1-.4.2-.7.2Z" />,
  },
  clipboard: {
    back: <rect x="7.4" y="1.6" width="9.2" height="5.4" rx="2" />,
    front: <rect x="3.8" y="4.2" width="16.4" height="17.8" rx="3.4" />,
    detail: (c) => <path d="m8.4 14 2.5 2.5 4.9-5" fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />,
  },
  trophy: {
    back: <path d="M6.5 3h11v6.2a5.5 5.5 0 0 1-11 0ZM3.2 5h3.3v4.6A3.4 3.4 0 0 1 3.2 6.2ZM20.8 5h-3.3v4.6a3.4 3.4 0 0 0 3.3-3.4Z" />,
    front: <rect x="6.6" y="16.4" width="10.8" height="5.2" rx="1.8" />,
    detail: (c) => <path d="M12 14.6v1.8" stroke={c} strokeWidth={2} strokeLinecap="round" />,
  },
  bell: {
    back: <path d="M12 2.2a7 7 0 0 1 7 7v3.6l1.8 3.3a1.2 1.2 0 0 1-1 1.8H4.2a1.2 1.2 0 0 1-1-1.8L5 12.8V9.2a7 7 0 0 1 7-7Z" />,
    front: <circle cx="12" cy="18.6" r="3.4" />,
    detail: (c) => <path d="M16.6 5.2a6 6 0 0 1 1.6 3" fill="none" stroke={c} strokeWidth={1.6} strokeLinecap="round" />,
  },
  clock: {
    back: <circle cx="12" cy="12" r="9.8" />,
    front: <circle cx="12" cy="12" r="7" />,
    detail: (c) => <path d="M12 7v5l3.2 2.2" fill="none" stroke={c} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />,
  },
  users: {
    back: (
      <>
        <circle cx="17.2" cy="6.4" r="3.2" />
        <path d="M11.2 16.6a6 6 0 0 1 12 0c0 .4-.3.7-.7.7H11.9c-.4 0-.7-.3-.7-.7Z" />
      </>
    ),
    front: <rect x="1.8" y="7" width="14.6" height="15" rx="3.2" />,
    detail: (c) => <path d="M5.2 12h7.6M5.2 15.4h7.6M5.2 18.6h4.4" fill="none" stroke={c} strokeWidth={1.6} strokeLinecap="round" />,
  },
  files: {
    back: <rect x="8" y="2" width="13" height="16" rx="2.8" />,
    front: <rect x="3" y="6" width="13" height="16" rx="2.8" />,
    detail: (c) => <path d="M6.4 12h6.2M6.4 15.4h6.2M6.4 18.6h3.6" fill="none" stroke={c} strokeWidth={1.5} strokeLinecap="round" />,
  },
  shield: {
    back: <path d="M12 2.2 19.6 5c.5.2.9.7.9 1.3v4.9c0 5.2-3.4 9.1-8 10.7-.3.1-.7.1-1 0-4.6-1.6-8-5.5-8-10.7V6.3c0-.6.4-1.1.9-1.3Z" />,
    front: <path d="M12 2.2 19.6 5c.5.2.9.7.9 1.3v4.9c0 5.2-3.4 9.1-8 10.7l-.5.1Z" />,
    detail: (c) => <path d="m8.6 12 2.4 2.4 4.4-4.6" fill="none" stroke={c} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />,
  },
  notebook: {
    back: <rect x="3" y="2" width="14" height="20" rx="3" />,
    front: <rect x="9" y="6" width="12.5" height="15" rx="2.6" />,
    detail: (c) => <path d="M12.2 10.6h6.2M12.2 14h6.2M12.2 17.4h3.6" fill="none" stroke={c} strokeWidth={1.5} strokeLinecap="round" />,
  },
  logout: {
    back: <rect x="2.6" y="2.6" width="12" height="18.8" rx="3" />,
    front: <path d="M10.5 9.6h5.2V6.8c0-.6.7-.9 1.1-.5l5.2 5.1c.3.3.3.8 0 1.1l-5.2 5.1c-.4.4-1.1.1-1.1-.5v-2.8h-5.2c-.6 0-1-.4-1-1v-2.7c0-.6.4-1 1-1Z" />,
  },
  heart: {
    back: <path d="M12 21.2c-.4 0-.8-.1-1.1-.4C5.6 17 3 13.9 3 10.4A5 5 0 0 1 12 7.4a5 5 0 0 1 9 3c0 3.5-2.6 6.6-7.9 10.4-.3.3-.7.4-1.1.4Z" />,
    front: <path d="M12 7.4a5 5 0 0 1 9 3c0 3.5-2.6 6.6-7.9 10.4-.3.3-.7.4-1.1.4Z" />,
  },
  wind: {
    back: <rect x="2" y="9.6" width="15" height="4.8" rx="2.4" />,
    front: (
      <>
        <rect x="6" y="3.6" width="16" height="4.8" rx="2.4" />
        <rect x="6" y="15.6" width="12" height="4.8" rx="2.4" />
      </>
    ),
  },
  lock: {
    back: <path d="M7 10V7.5a5 5 0 0 1 10 0V10h-2.6V7.5a2.4 2.4 0 0 0-4.8 0V10Z" />,
    front: <rect x="3.8" y="9.6" width="16.4" height="12.4" rx="3.4" />,
    detail: (c) => <path d="M12 14.2v3.2" fill="none" stroke={c} strokeWidth={2.1} strokeLinecap="round" />,
  },
  video: {
    back: <rect x="1.8" y="5.5" width="14" height="13" rx="3.4" />,
    front: <path d="M14.2 10.3 20.4 6.8c.7-.4 1.6.1 1.6.9v8.6c0 .8-.9 1.3-1.6.9l-6.2-3.5Z" />,
  },
  pin: {
    back: <path d="M12 1.8a7.8 7.8 0 0 1 7.8 7.8c0 5.3-5.9 11.3-6.9 12.2a1.3 1.3 0 0 1-1.8 0c-1-.9-6.9-6.9-6.9-12.2A7.8 7.8 0 0 1 12 1.8Z" />,
    front: <circle cx="12" cy="9.6" r="3.8" />,
  },
  phone: {
    back: <rect x="5.6" y="1.8" width="12.8" height="20.4" rx="3.4" />,
    front: <rect x="7.8" y="4.4" width="8.4" height="12.6" rx="1.8" />,
    detail: () => <circle cx="12" cy="19.4" r="1" fill="#ffffff" />,
  },
  sprout: {
    back: (
      <>
        <rect x="10.9" y="10.5" width="2.2" height="11.2" rx="1.1" />
        <path d="M11.3 12.8C6.9 12.6 3.9 9.6 3.7 5.2c0-.5.4-.9.9-.9 4.4.2 7.4 3.2 7.6 7.6 0 .5-.4.9-.9.9Z" />
      </>
    ),
    front: <path d="M12.8 13.6c.2-4.4 3.2-7.4 7.6-7.6.5 0 .9.4.9.9-.2 4.4-3.2 7.4-7.6 7.6-.5 0-.9-.4-.9-.9Z" />,
  },
};

/**
 * A glass icon. tone="dark" for light backgrounds (deep green + frosted white),
 * tone="light" for dark backgrounds (white + frosted sage).
 */
export function GlassIcon({ name, size = 24, tone = "dark", className }: { name: GlassName; size?: number; tone?: "dark" | "light"; className?: string }) {
  const icon = ICONS[name];
  const p = tone === "dark" ? "gd" : "gl";
  const detailColor = tone === "dark" ? "#1f3b34" : "#ffffff";
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden focusable="false">
      <g filter="url(#glass-shadow)">
        <g fill={`url(#${p}-back)`}>{icon.back}</g>
        <g fill={`url(#${p}-front)`} stroke="url(#glass-edge)" strokeWidth={0.7}>{icon.front}</g>
        {icon.detail?.(detailColor)}
      </g>
    </svg>
  );
}

/** Shared gradients and shadow for all glass icons. Render once per page (root layout). */

/* Liquid glass refraction map: red bends sideways near the left/right edges, green bends near the top/bottom.
   Neutral (128) in the middle leaves the centre undistorted, like a thick glass lens. Used by .lg-refract in CSS. */
const REFRACT_X = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'%3E%3Cdefs%3E%3ClinearGradient id='h'%3E%3Cstop offset='0' stop-color='%23f00'/%3E%3Cstop offset='.16' stop-color='%23800000'/%3E%3Cstop offset='.84' stop-color='%23800000'/%3E%3Cstop offset='1' stop-color='%23000'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='100' height='100' fill='url%28%23h%29'/%3E%3C/svg%3E";
const REFRACT_Y = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'%3E%3Cdefs%3E%3ClinearGradient id='v' x2='0' y2='1'%3E%3Cstop offset='0' stop-color='%230f0'/%3E%3Cstop offset='.22' stop-color='%23008000'/%3E%3Cstop offset='.78' stop-color='%23008000'/%3E%3Cstop offset='1' stop-color='%23000'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='100' height='100' fill='url%28%23v%29'/%3E%3C/svg%3E";

export function GlassDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }} aria-hidden focusable="false">
      <defs>
        {/* Logo tile: deep gradient plus a soft top-left gloss. Recoloured per role theme in CSS. */}
        <linearGradient id="logo-tile" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#4f8674" />
          <stop offset="1" stopColor="#173029" />
        </linearGradient>
        <radialGradient id="logo-gloss" cx="0.3" cy="0.05" r="0.9">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.35" />
          <stop offset="0.55" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <filter id="lg-refract" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feImage href={REFRACT_X} x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="mx" />
          <feImage href={REFRACT_Y} x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="my" />
          <feComposite in="mx" in2="my" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" result="map" />
          <feDisplacementMap in="SourceGraphic" in2="map" scale="32" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        {/* dark tone: deep forest back, frosted white front */}
        <linearGradient id="gd-back" x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#4f8674" />
          <stop offset="1" stopColor="#173029" />
        </linearGradient>
        <linearGradient id="gd-front" x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#eef6f1" stopOpacity="0.95" />
          <stop offset="1" stopColor="#9dc1b1" stopOpacity="0.92" />
        </linearGradient>
        {/* light tone: white back, frosted sage front */}
        <linearGradient id="gl-back" x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#cfe2d8" />
        </linearGradient>
        <linearGradient id="gl-front" x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#a9c9bb" stopOpacity="0.92" />
          <stop offset="1" stopColor="#4f8674" stopOpacity="0.8" />
        </linearGradient>
        <linearGradient id="glass-edge" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="0.6" stopColor="#ffffff" stopOpacity="0.15" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <filter id="glass-shadow" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="0.8" stdDeviation="0.7" floodColor="#173029" floodOpacity="0.22" />
        </filter>
      </defs>
    </svg>
  );
}
