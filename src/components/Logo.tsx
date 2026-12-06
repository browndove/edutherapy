// The EduTherapy logo: a rounded tile with a white mark, plus the "EduTherapy" wordmark.
// The tile colour follows the role theme (green for students, brown for counsellors, charcoal for admins).
// Three original designs are included; change LOGO_STYLE to switch everywhere.

export type LogoStyle = "book" | "heart" | "bubble";
export const LOGO_STYLE: LogoStyle = "book";

/** White mark paths on a 64x64 grid. */
function Mark({ style }: { style: LogoStyle }) {
  if (style === "heart") {
    return (
      <>
        <path d="M31 52 C21 45 9.5 36.5 9.5 25.5 C9.5 18 15 13.5 21 13.5 C25.8 13.5 29.2 16.3 31 20 Z" fill="#fff" />
        <path d="M33 52 C43 45 54.5 36.5 54.5 25.5 C54.5 18 49 13.5 43 13.5 C38.2 13.5 34.8 16.3 33 20 Z" fill="#fff" fillOpacity={0.78} />
        <path d="M29.5 48 C23 40 18.5 32 16.5 23.5" className="logo-vein" strokeWidth={1.8} strokeLinecap="round" fill="none" />
        <path d="M34.5 48 C41 40 45.5 32 47.5 23.5" className="logo-vein" strokeWidth={1.8} strokeLinecap="round" fill="none" />
      </>
    );
  }
  if (style === "bubble") {
    return (
      <>
        <path d="M14 12 H50 A8 8 0 0 1 58 20 V38 A8 8 0 0 1 50 46 H28 L17 54 L19 46 H14 A8 8 0 0 1 6 38 V20 A8 8 0 0 1 14 12 Z" fill="#fff" />
        <path d="M22 37 C22 26 30 19.5 42 19.5 C42 31 35 37.5 22 37 Z" className="logo-leaf" />
        <path d="M24.5 34.5 C29 30 33.5 26.5 38.5 23.5" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" fill="none" />
      </>
    );
  }
  // "book": an open book with a sprout growing from the spine (learning + growth)
  return (
    <>
      <path d="M8 47 C16 42.5 24 42.5 31 47 V27.5 C24 23 16 23 8 27.5 Z" fill="#fff" />
      <path d="M56 47 C48 42.5 40 42.5 33 47 V27.5 C40 23 48 23 56 27.5 Z" fill="#fff" fillOpacity={0.78} />
      <path d="M32 27 C32 22 32 18.5 32 14" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" fill="none" />
      <path d="M31.4 20.5 C25.5 20.8 21.5 17 21.3 11.5 C27 11.3 31 14.8 31.4 20.5 Z" fill="#fff" />
      <path d="M32.6 16.8 C38.5 17 42.6 13.2 42.8 7.6 C37 7.4 32.9 11 32.6 16.8 Z" fill="#fff" fillOpacity={0.85} />
    </>
  );
}

/** The logo tile on its own (app icon style). Gradients live in <GlassDefs/>. */
export function LogoMark({ size = 40, className = "", style = LOGO_STYLE }: { size?: number; className?: string; style?: LogoStyle }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={`logo-mark ${className}`.trim()} aria-hidden focusable="false">
      <rect width={64} height={64} rx={16} fill="url(#logo-tile)" />
      <rect width={64} height={64} rx={16} fill="url(#logo-gloss)" />
      <Mark style={style} />
    </svg>
  );
}

/** Tile plus the "EduTherapy" wordmark. */
export function Logo({ size = 38 }: { size?: number }) {
  return (
    <span className="logo">
      <LogoMark size={size} />
      <span className="logo-word">
        Edu<b>Therapy</b>
      </span>
    </span>
  );
}
