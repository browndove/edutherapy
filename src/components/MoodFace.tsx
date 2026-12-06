// Hand-drawn mood faces (SVG, not emoji). Level 1 = struggling ... 5 = great.

const MOUTHS: Record<number, string> = {
  1: "M8 17.5 Q12 13.5 16 17.5",
  2: "M8.5 16.5 Q12 14.8 15.5 16.5",
  3: "M8.5 15.5 L15.5 15.5",
  4: "M8.5 14.5 Q12 17 15.5 14.5",
  5: "M7.5 13.8 Q12 19 16.5 13.8",
};

export function MoodFace({ level, className }: { level: number; className?: string }) {
  const sad = level <= 2;
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden focusable="false" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
      {level === 5 ? (
        <>
          <path d="M7.6 10 Q8.6 8.6 9.6 10" />
          <path d="M14.4 10 Q15.4 8.6 16.4 10" />
        </>
      ) : (
        <>
          <circle cx="8.7" cy="10" r="1.05" fill="currentColor" stroke="none" />
          <circle cx="15.3" cy="10" r="1.05" fill="currentColor" stroke="none" />
        </>
      )}
      {sad && (
        <>
          <path d="M7 8.3 L9.7 7.2" />
          <path d="M17 8.3 L14.3 7.2" />
        </>
      )}
      <path d={MOUTHS[level] ?? MOUTHS[3]} />
      {level >= 4 && (
        <>
          <circle cx="6.4" cy="13.4" r="1.1" fill="#e6b7a4" stroke="none" opacity={0.8} />
          <circle cx="17.6" cy="13.4" r="1.1" fill="#e6b7a4" stroke="none" opacity={0.8} />
        </>
      )}
    </svg>
  );
}
