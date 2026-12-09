// EduTherapy "glass" icon set: original icons drawn for this app.
// Each icon is two layers: a deep-green gradient shape behind, and a frosted translucent
// shape in front with a light edge, plus a soft shadow. The gradients live once in
// <GlassDefs /> (rendered in the root layout) and are shared by every icon.
import type { IconType } from "react-icons";
import {
  PiAddressBookFill,
  PiBellFill,
  PiBookOpenTextFill,
  PiBookmarkSimpleFill,
  PiCalendarDotsFill,
  PiChatsCircleFill,
  PiClipboardTextFill,
  PiClockFill,
  PiFilesFill,
  PiHeartFill,
  PiHouseFill,
  PiLockSimpleFill,
  PiMapPinFill,
  PiNotebookFill,
  PiPhoneFill,
  PiPlantFill,
  PiShieldCheckFill,
  PiSignOutFill,
  PiSparkleFill,
  PiTrophyFill,
  PiUserListFill,
  PiUsersThreeFill,
  PiVideoCameraFill,
  PiWindFill,
} from "react-icons/pi";

export type GlassName =
  | "home" | "find" | "calendar" | "messages" | "sparkle" | "community" | "book" | "bookmark"
  | "clipboard" | "clock" | "users" | "files" | "shield" | "notebook" | "logout" | "heart"
  | "wind" | "lock" | "sprout" | "video" | "pin" | "phone" | "bell" | "trophy";

/** Filled icon (Phosphor) for each name. Dark tone follows the text colour; light tone is white. */
const FILLED: Record<GlassName, IconType> = {
  home: PiHouseFill,
  find: PiUserListFill,
  calendar: PiCalendarDotsFill,
  messages: PiChatsCircleFill,
  sparkle: PiSparkleFill,
  community: PiUsersThreeFill,
  book: PiBookOpenTextFill,
  bookmark: PiBookmarkSimpleFill,
  clipboard: PiClipboardTextFill,
  clock: PiClockFill,
  users: PiAddressBookFill,
  files: PiFilesFill,
  shield: PiShieldCheckFill,
  notebook: PiNotebookFill,
  logout: PiSignOutFill,
  heart: PiHeartFill,
  wind: PiWindFill,
  lock: PiLockSimpleFill,
  sprout: PiPlantFill,
  video: PiVideoCameraFill,
  pin: PiMapPinFill,
  phone: PiPhoneFill,
  bell: PiBellFill,
  trophy: PiTrophyFill,
};

export function GlassIcon({ name, size = 24, tone = "dark", className }: { name: GlassName; size?: number; tone?: "dark" | "light"; className?: string }) {
  const Icon = FILLED[name];
  return <Icon size={size} className={className} color={tone === "light" ? "#ffffff" : "currentColor"} aria-hidden focusable={false} />;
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
