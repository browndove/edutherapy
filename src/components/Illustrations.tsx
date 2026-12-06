// Original illustrations for EduTherapy, drawn in SVG (no stock images, no emoji).
// Colours come from the sage/forest palette. All are decorative (aria-hidden).
import type { CSSProperties, ReactNode } from "react";

const FOREST = "#1f3b34";
const FOREST_2 = "#2f5a4e";
const SAGE = "#8fb5a5";
const SAGE_LIGHT = "#c9ddd3";
const MINT = "#e6f0eb";
const SAND = "#f3ede2";
const SAND_DARK = "#e3d7c3";
const GOLD = "#d9b56c";
const CREAM = "#fbf8f2";

type Props = { className?: string; style?: CSSProperties };

function Svg({ viewBox, children, className, style }: Props & { viewBox: string; children: ReactNode }) {
  return (
    <svg viewBox={viewBox} className={className} style={style} aria-hidden focusable="false" xmlns="http://www.w3.org/2000/svg">
      {children}
    </svg>
  );
}

/** One leaf, pointing right from (0,0). */
function Leaf({ x, y, angle, scale = 1, fill = "none", stroke = "currentColor", vein = true }: {
  x: number; y: number; angle: number; scale?: number; fill?: string; stroke?: string; vein?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
      <path d="M0 0 C10 -13 30 -13 42 0 C30 13 10 13 0 0 Z" fill={fill} stroke={stroke} strokeWidth={1.4 / scale} strokeLinejoin="round" />
      {vein && <path d="M2 0 L36 0" stroke={stroke} strokeWidth={1 / scale} strokeLinecap="round" opacity={0.7} />}
    </g>
  );
}

const SPRIG_LEAVES: [number, number, number][] = [
  [44, 168, 200], [58, 150, -25], [74, 126, 205], [90, 104, -30], [108, 80, 210], [124, 60, -35], [140, 42, 215],
];

/** Line-art botanical branch. Used large and faint as a watermark. */
export function BotanicalSprig(props: Props) {
  return (
    <Svg viewBox="0 0 200 200" {...props}>
      <g fill="none" stroke="currentColor" strokeLinecap="round">
        <path d="M28 196 C60 150 92 108 158 26" strokeWidth={1.6} />
        {SPRIG_LEAVES.map(([x, y, a], i) => (
          <Leaf key={i} x={x} y={y} angle={a} scale={0.95 - i * 0.05} />
        ))}
      </g>
    </Svg>
  );
}

/** Soft flower with leaves, in the spirit of the calm/meditation references. */
export function FlowerArt(props: Props) {
  const petals = [0, 60, 120, 180, 240, 300];
  return (
    <Svg viewBox="0 0 220 260" {...props}>
      <path d="M112 128 C108 170 100 210 86 258" fill="none" stroke={FOREST_2} strokeWidth={3} strokeLinecap="round" />
      <Leaf x={104} y={186} angle={200} scale={1.5} fill={SAGE} stroke={FOREST_2} />
      <Leaf x={98} y={214} angle={-20} scale={1.25} fill={SAGE_LIGHT} stroke={FOREST_2} />
      <circle cx={112} cy={92} r={70} fill={MINT} opacity={0.6} />
      <g transform="translate(112 92)">
        {petals.map((a) => (
          <ellipse key={`b${a}`} cx={0} cy={-30} rx={20} ry={36} transform={`rotate(${a + 30})`} fill={SAND} stroke={SAND_DARK} strokeWidth={1.2} />
        ))}
        {petals.map((a) => (
          <ellipse key={`f${a}`} cx={0} cy={-26} rx={17} ry={32} transform={`rotate(${a})`} fill={CREAM} stroke={SAND_DARK} strokeWidth={1.2} />
        ))}
        <circle r={13} fill={GOLD} />
        <circle r={13} fill="none" stroke="#c29c52" strokeWidth={1.2} strokeDasharray="2 3" />
      </g>
    </Svg>
  );
}

/** Layered hills with a low sun. Calm, wide format for hero cards. */
export function CalmHills(props: Props) {
  return (
    <Svg viewBox="0 0 400 220" {...props}>
      <circle cx={290} cy={92} r={42} fill={GOLD} opacity={0.35} />
      <circle cx={290} cy={92} r={26} fill={GOLD} opacity={0.55} />
      <path d="M0 150 C70 110 130 118 200 140 C270 162 330 120 400 112 L400 220 L0 220 Z" fill={SAGE_LIGHT} />
      <path d="M0 176 C80 140 150 156 220 172 C290 188 340 160 400 154 L400 220 L0 220 Z" fill={SAGE} opacity={0.85} />
      <path d="M0 200 C90 182 170 196 250 204 C320 211 360 196 400 192 L400 220 L0 220 Z" fill={FOREST_2} opacity={0.85} />
      <g fill="none" stroke={FOREST} strokeWidth={1.6} strokeLinecap="round" opacity={0.5}>
        <path d="M120 70 q6 -6 12 0 q6 -6 12 0" />
        <path d="M152 52 q5 -5 10 0 q5 -5 10 0" />
      </g>
    </Svg>
  );
}

/** A seated figure breathing calmly, surrounded by leaves. */
export function MeditatingFigure(props: Props) {
  return (
    <Svg viewBox="0 0 220 200" {...props}>
      <ellipse cx={110} cy={178} rx={86} ry={10} fill={FOREST} opacity={0.08} />
      <circle cx={110} cy={92} r={70} fill={MINT} />
      <circle cx={110} cy={92} r={52} fill="#ffffff" opacity={0.55} />
      <Leaf x={36} y={150} angle={-140} scale={1.1} fill={SAGE_LIGHT} stroke={FOREST_2} />
      <Leaf x={186} y={146} angle={-40} scale={1.1} fill={SAGE_LIGHT} stroke={FOREST_2} />
      <circle cx={110} cy={58} r={15} fill={FOREST} />
      <path d="M90 80 Q110 70 130 80 L138 128 Q110 136 82 128 Z" fill={FOREST_2} />
      <path d="M90 84 C76 102 72 120 84 138" fill="none" stroke={FOREST_2} strokeWidth={9} strokeLinecap="round" />
      <path d="M130 84 C144 102 148 120 136 138" fill="none" stroke={FOREST_2} strokeWidth={9} strokeLinecap="round" />
      <ellipse cx={110} cy={146} rx={56} ry={15} fill={FOREST} />
      <circle cx={84} cy={139} r={5} fill={SAND} />
      <circle cx={136} cy={139} r={5} fill={SAND} />
      <g fill="none" stroke={SAGE} strokeWidth={1.6} strokeLinecap="round">
        <path d="M60 52 q8 -10 16 0" />
        <path d="M144 40 q8 -10 16 0" />
      </g>
    </Svg>
  );
}

/** Two speech bubbles. For messaging empty states. */
export function ConversationArt(props: Props) {
  return (
    <Svg viewBox="0 0 220 170" {...props}>
      <circle cx={110} cy={86} r={74} fill={MINT} />
      <rect x={30} y={36} width={112} height={66} rx={18} fill="#ffffff" stroke={SAGE_LIGHT} strokeWidth={1.5} />
      <path d="M52 102 L46 120 L70 102 Z" fill="#ffffff" stroke={SAGE_LIGHT} strokeWidth={1.5} strokeLinejoin="round" />
      <path d="M50 102 L70 102" stroke="#ffffff" strokeWidth={3} />
      <rect x={46} y={54} width={72} height={7} rx={3.5} fill={SAGE_LIGHT} />
      <rect x={46} y={70} width={52} height={7} rx={3.5} fill={SAGE_LIGHT} />
      <rect x={92} y={86} width={98} height={56} rx={18} fill={FOREST_2} />
      <path d="M166 142 L176 158 L154 142 Z" fill={FOREST_2} />
      <circle cx={122} cy={114} r={5} fill={CREAM} />
      <circle cx={141} cy={114} r={5} fill={CREAM} opacity={0.8} />
      <circle cx={160} cy={114} r={5} fill={CREAM} opacity={0.6} />
      <Leaf x={176} y={40} angle={-50} scale={0.8} fill={SAGE_LIGHT} stroke={FOREST_2} />
    </Svg>
  );
}

/** Calendar with a booked day. For booking/appointments empty states. */
export function CalendarArt(props: Props) {
  const days = Array.from({ length: 15 }, (_, i) => i);
  return (
    <Svg viewBox="0 0 220 170" {...props}>
      <circle cx={110} cy={88} r={74} fill={MINT} />
      <rect x={46} y={34} width={128} height={112} rx={16} fill="#ffffff" stroke={SAGE_LIGHT} strokeWidth={1.5} />
      <path d="M46 50 Q46 34 62 34 L158 34 Q174 34 174 50 L174 62 L46 62 Z" fill={FOREST_2} />
      <rect x={72} y={26} width={6} height={18} rx={3} fill={FOREST} />
      <rect x={142} y={26} width={6} height={18} rx={3} fill={FOREST} />
      {days.map((d) => {
        const cx = 66 + (d % 5) * 22;
        const cy = 82 + Math.floor(d / 5) * 22;
        return d === 8 ? (
          <g key={d}>
            <circle cx={cx} cy={cy} r={10} fill={GOLD} />
            <path d={`M${cx - 4} ${cy} l3 3 l6 -6`} fill="none" stroke={FOREST} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ) : (
          <circle key={d} cx={cx} cy={cy} r={3} fill={SAGE_LIGHT} />
        );
      })}
      <Leaf x={182} y={132} angle={-60} scale={0.9} fill={SAGE} stroke={FOREST_2} />
      <Leaf x={36} y={136} angle={-125} scale={0.8} fill={SAGE_LIGHT} stroke={FOREST_2} />
    </Svg>
  );
}

/** Open book with a sprout. For resources. */
export function ReadingArt(props: Props) {
  return (
    <Svg viewBox="0 0 220 170" {...props}>
      <circle cx={110} cy={92} r={72} fill={MINT} />
      <path d="M110 70 C110 50 110 40 110 30" stroke={FOREST_2} strokeWidth={2.5} strokeLinecap="round" />
      <Leaf x={110} y={44} angle={-35} scale={0.75} fill={SAGE} stroke={FOREST_2} />
      <Leaf x={110} y={52} angle={-150} scale={0.7} fill={SAGE_LIGHT} stroke={FOREST_2} />
      <path d="M110 74 C88 64 62 64 40 72 L40 140 C62 132 88 132 110 142 Z" fill="#ffffff" stroke={SAGE_LIGHT} strokeWidth={1.5} strokeLinejoin="round" />
      <path d="M110 74 C132 64 158 64 180 72 L180 140 C158 132 132 132 110 142 Z" fill={CREAM} stroke={SAND_DARK} strokeWidth={1.5} strokeLinejoin="round" />
      <g stroke={SAGE_LIGHT} strokeWidth={4} strokeLinecap="round">
        <path d="M54 90 L94 86" />
        <path d="M54 104 L94 100" />
        <path d="M54 118 L82 115" />
      </g>
      <g stroke={SAND_DARK} strokeWidth={4} strokeLinecap="round">
        <path d="M126 86 L166 90" />
        <path d="M126 100 L166 104" />
      </g>
    </Svg>
  );
}


const BLUSH = "#efcfc3";
const BLUSH_DARK = "#d9a593";

/** Potted plant with fresh leaves. Growth, small steps. */
export function PlantArt(props: Props) {
  return (
    <Svg viewBox="0 0 160 170" {...props}>
      <circle cx={80} cy={84} r={66} fill={MINT} />
      <path d="M80 118 C80 96 80 78 80 52" stroke={FOREST_2} strokeWidth={3} strokeLinecap="round" fill="none" />
      <path d="M80 92 C70 86 64 80 60 70" stroke={FOREST_2} strokeWidth={2.2} strokeLinecap="round" fill="none" />
      <path d="M80 80 C90 74 96 66 98 56" stroke={FOREST_2} strokeWidth={2.2} strokeLinecap="round" fill="none" />
      <Leaf x={80} y={54} angle={-75} scale={0.9} fill={SAGE} stroke={FOREST_2} />
      <Leaf x={60} y={72} angle={-155} scale={1.05} fill={SAGE_LIGHT} stroke={FOREST_2} />
      <Leaf x={98} y={58} angle={-25} scale={1.05} fill={SAGE} stroke={FOREST_2} />
      <Leaf x={80} y={100} angle={200} scale={0.9} fill={SAGE_LIGHT} stroke={FOREST_2} />
      <Leaf x={80} y={104} angle={-20} scale={0.85} fill={SAGE} stroke={FOREST_2} />
      <path d="M52 118 L108 118 L100 156 Q99 160 95 160 L65 160 Q61 160 60 156 Z" fill={BLUSH} stroke={BLUSH_DARK} strokeWidth={1.5} strokeLinejoin="round" />
      <rect x={48} y={112} width={64} height={10} rx={5} fill={BLUSH_DARK} />
      <path d="M62 138 q18 8 36 0" stroke="#ffffff" strokeWidth={2} strokeLinecap="round" fill="none" opacity={0.6} />
    </Svg>
  );
}

/** Lotus on still water. Calm, breathing. */
export function LotusArt(props: Props) {
  return (
    <Svg viewBox="0 0 220 150" {...props}>
      <ellipse cx={110} cy={118} rx={96} ry={22} fill={MINT} />
      <g fill="none" stroke={SAGE} strokeWidth={1.6} strokeLinecap="round" opacity={0.8}>
        <path d="M40 124 q14 -6 28 0" />
        <path d="M152 126 q14 -6 28 0" />
        <path d="M86 136 q24 -6 48 0" />
      </g>
      <ellipse cx={74} cy={112} rx={30} ry={7} fill={SAGE} />
      <ellipse cx={150} cy={114} rx={26} ry={6} fill={SAGE_LIGHT} />
      <g stroke={BLUSH_DARK} strokeWidth={1.3} strokeLinejoin="round">
        <path d="M110 108 C80 108 60 92 54 76 C76 76 98 88 110 108 Z" fill={BLUSH} />
        <path d="M110 108 C140 108 160 92 166 76 C144 76 122 88 110 108 Z" fill={BLUSH} />
        <path d="M110 108 C88 98 78 74 82 52 C98 62 110 84 110 108 Z" fill="#f5ddd4" />
        <path d="M110 108 C132 98 142 74 138 52 C122 62 110 84 110 108 Z" fill="#f5ddd4" />
        <path d="M110 108 C96 92 96 60 110 36 C124 60 124 92 110 108 Z" fill={CREAM} />
      </g>
      <circle cx={110} cy={96} r={5} fill={GOLD} />
    </Svg>
  );
}

/** Two people talking, seated, with a plant between them. A counselling session. */
export function TalkingArt(props: Props) {
  return (
    <Svg viewBox="0 0 260 180" {...props}>
      <ellipse cx={130} cy={166} rx={112} ry={10} fill={FOREST} opacity={0.08} />
      <circle cx={130} cy={92} r={78} fill={MINT} />
      {/* speech bubbles */}
      <rect x={66} y={20} width={56} height={30} rx={12} fill="#ffffff" stroke={SAGE_LIGHT} strokeWidth={1.4} />
      <path d="M80 50 l-4 10 l12 -10 Z" fill="#ffffff" stroke={SAGE_LIGHT} strokeWidth={1.4} strokeLinejoin="round" />
      <circle cx={84} cy={35} r={3} fill={SAGE} /><circle cx={94} cy={35} r={3} fill={SAGE} /><circle cx={104} cy={35} r={3} fill={SAGE} />
      <rect x={142} y={30} width={48} height={26} rx={11} fill={FOREST_2} />
      <path d="M176 56 l6 9 l-14 -9 Z" fill={FOREST_2} />
      <path d="M154 43 h24" stroke={CREAM} strokeWidth={3} strokeLinecap="round" />
      {/* left person */}
      <circle cx={70} cy={78} r={12} fill={FOREST} />
      <path d="M56 96 Q70 88 84 96 L88 128 L54 128 Z" fill={SAGE} />
      <path d="M84 104 L100 114" stroke={SAGE} strokeWidth={7} strokeLinecap="round" />
      <path d="M54 128 L92 128 L96 152" stroke={FOREST_2} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M46 104 L46 158 M46 130 L86 130" stroke={SAND_DARK} strokeWidth={4} strokeLinecap="round" />
      {/* right person */}
      <circle cx={190} cy={78} r={12} fill={FOREST_2} />
      <path d="M176 96 Q190 88 204 96 L206 128 L172 128 Z" fill={BLUSH} />
      <path d="M176 104 L160 114" stroke={BLUSH} strokeWidth={7} strokeLinecap="round" />
      <path d="M206 128 L168 128 L164 152" stroke={FOREST} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M214 104 L214 158 M214 130 L174 130" stroke={SAND_DARK} strokeWidth={4} strokeLinecap="round" />
      {/* small table + plant */}
      <path d="M116 132 L144 132 M130 132 L130 158" stroke={SAND_DARK} strokeWidth={4} strokeLinecap="round" />
      <path d="M122 132 L138 132 L136 120 L124 120 Z" fill={BLUSH_DARK} />
      <Leaf x={130} y={120} angle={-60} scale={0.5} fill={SAGE} stroke={FOREST_2} />
      <Leaf x={130} y={120} angle={-120} scale={0.5} fill={SAGE_LIGHT} stroke={FOREST_2} />
    </Svg>
  );
}

/** A winding path towards a rising sun. A journey, one step at a time. */
export function SunPathArt(props: Props) {
  return (
    <Svg viewBox="0 0 320 170" {...props}>
      <circle cx={210} cy={70} r={36} fill={GOLD} opacity={0.35} />
      <circle cx={210} cy={70} r={22} fill={GOLD} opacity={0.6} />
      <path d="M0 110 C60 84 120 92 170 104 C220 116 270 92 320 88 L320 170 L0 170 Z" fill={SAGE_LIGHT} />
      <path d="M0 136 C70 116 140 126 200 134 C250 140 290 128 320 124 L320 170 L0 170 Z" fill={SAGE} />
      <path d="M150 170 C160 150 200 142 196 128 C192 116 176 112 196 104" fill="none" stroke={CREAM} strokeWidth={14} strokeLinecap="round" />
      <path d="M150 170 C160 150 200 142 196 128 C192 116 176 112 196 104" fill="none" stroke={SAND_DARK} strokeWidth={1.2} strokeDasharray="3 5" />
      {[ [40, 104, 1], [64, 98, 0.8], [262, 96, 0.9], [286, 92, 0.7] ].map(([x, y, sc], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${sc})`}>
          <path d="M0 0 L0 18" stroke={FOREST} strokeWidth={2.4} strokeLinecap="round" />
          <circle cx={0} cy={-4} r={10} fill={FOREST_2} />
          <circle cx={-4} cy={-8} r={4} fill={SAGE} opacity={0.6} />
        </g>
      ))}
      <g fill="none" stroke={FOREST} strokeWidth={1.5} strokeLinecap="round" opacity={0.45}>
        <path d="M110 46 q5 -5 10 0 q5 -5 10 0" />
        <path d="M140 30 q4 -4 8 0 q4 -4 8 0" />
      </g>
    </Svg>
  );
}

/** Warm mug on a book. Self-care, taking a break. */
export function MugArt(props: Props) {
  return (
    <Svg viewBox="0 0 180 160" {...props}>
      <circle cx={90} cy={84} r={66} fill={MINT} />
      <g fill="none" stroke={SAGE} strokeWidth={2.2} strokeLinecap="round">
        <path d="M76 52 c-6 -8 6 -12 0 -22" />
        <path d="M92 50 c-6 -8 6 -12 0 -22" />
      </g>
      <rect x={40} y={124} width={104} height={14} rx={4} fill={FOREST_2} />
      <rect x={46} y={112} width={92} height={14} rx={4} fill={BLUSH} stroke={BLUSH_DARK} strokeWidth={1.2} />
      <path d="M54 119 h76" stroke="#ffffff" strokeWidth={1.5} opacity={0.6} />
      <path d="M58 62 L114 62 L110 108 Q109 112 104 112 L68 112 Q63 112 62 108 Z" fill={CREAM} stroke={SAND_DARK} strokeWidth={1.5} strokeLinejoin="round" />
      <path d="M113 72 C130 72 130 98 111 98" fill="none" stroke={SAND_DARK} strokeWidth={5} strokeLinecap="round" />
      <path d="M62 80 L112 80" stroke={SAGE} strokeWidth={6} />
      <Leaf x={86} y={92} angle={-30} scale={0.45} fill={SAGE} stroke={FOREST_2} vein={false} />
    </Svg>
  );
}

/** Faint watermark placed in a card corner. The parent needs position: relative. */
export function Watermark({ corner = "br", size = 220 }: { corner?: "br" | "tr" | "bl"; size?: number }) {
  return <BotanicalSprig className={`watermark watermark-${corner}`} style={{ width: size, height: size }} />;
}

/** Illustrated empty state. */
export function EmptyState({
  art,
  title,
  text,
  children,
}: {
  art: "chat" | "calendar" | "reading" | "calm" | "plant" | "lotus" | "talking" | "path" | "mug";
  title: string;
  text?: string;
  children?: ReactNode;
}) {
  const Art = { chat: ConversationArt, calendar: CalendarArt, reading: ReadingArt, calm: MeditatingFigure, plant: PlantArt, lotus: LotusArt, talking: TalkingArt, path: SunPathArt, mug: MugArt }[art];
  return (
    <div className="empty-state">
      <Art className="empty-art" />
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {children}
    </div>
  );
}

/* =====================================================================
   Small KPI illustrations (used in the corner of number tiles).
   Same palette and soft circle backdrop as the larger pieces.
   ===================================================================== */

/** Three students together. */
export function GroupArt(props: Props) {
  return (
    <Svg viewBox="0 0 160 140" {...props}>
      <circle cx={84} cy={74} r={60} fill={MINT} />
      <circle cx={50} cy={64} r={13} fill={SAGE_LIGHT} stroke={FOREST_2} strokeWidth={1.5} />
      <path d="M26 112 C26 92 36 82 50 82 C64 82 74 92 74 112 Z" fill={SAGE_LIGHT} stroke={FOREST_2} strokeWidth={1.5} strokeLinejoin="round" />
      <circle cx={118} cy={64} r={13} fill={BLUSH} stroke={BLUSH_DARK} strokeWidth={1.5} />
      <path d="M94 112 C94 92 104 82 118 82 C132 82 142 92 142 112 Z" fill={BLUSH} stroke={BLUSH_DARK} strokeWidth={1.5} strokeLinejoin="round" />
      <circle cx={84} cy={56} r={16} fill={FOREST_2} />
      <path d="M54 118 C54 92 68 80 84 80 C100 80 114 92 114 118 Z" fill={FOREST} />
      <path d="M76 98 l8 6 8 -6" fill="none" stroke={SAGE} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

/** Counsellor ID card with a little leaf. */
export function IdCardArt(props: Props) {
  return (
    <Svg viewBox="0 0 160 140" {...props}>
      <circle cx={84} cy={72} r={60} fill={SAND} />
      <rect x={30} y={38} width={104} height={72} rx={12} fill={CREAM} stroke={FOREST_2} strokeWidth={1.6} />
      <rect x={30} y={38} width={104} height={18} rx={12} fill={SAGE} />
      <rect x={30} y={48} width={104} height={8} fill={SAGE} />
      <circle cx={58} cy={80} r={14} fill={BLUSH} stroke={BLUSH_DARK} strokeWidth={1.4} />
      <path d="M48 94 q10 -10 20 0" fill={BLUSH_DARK} />
      <g stroke={FOREST_2} strokeWidth={3} strokeLinecap="round" opacity={0.75}>
        <path d="M82 74 h36" />
        <path d="M82 86 h26" />
        <path d="M82 98 h32" opacity={0.5} />
      </g>
      <Leaf x={124} y={34} angle={-60} scale={0.55} fill={SAGE_LIGHT} stroke={FOREST_2} />
    </Svg>
  );
}

/** Padlock with a leaf: private or locked. */
export function LockArt(props: Props) {
  return (
    <Svg viewBox="0 0 160 140" {...props}>
      <circle cx={82} cy={72} r={60} fill={MINT} />
      <path d="M60 66 V50 C60 36 70 28 82 28 C94 28 104 36 104 50 V66" fill="none" stroke={FOREST_2} strokeWidth={7} strokeLinecap="round" />
      <rect x={46} y={62} width={72} height={56} rx={14} fill={GOLD} stroke={FOREST_2} strokeWidth={1.6} />
      <rect x={46} y={62} width={72} height={14} rx={7} fill="#ffffff" opacity={0.35} />
      <circle cx={82} cy={88} r={7} fill={FOREST} />
      <path d="M82 92 v12" stroke={FOREST} strokeWidth={5} strokeLinecap="round" />
      <Leaf x={118} y={100} angle={-35} scale={0.6} fill={SAGE} stroke={FOREST_2} />
    </Svg>
  );
}

/** Wall clock among leaves: today, upcoming, time. */
export function ClockArt(props: Props) {
  return (
    <Svg viewBox="0 0 160 140" {...props}>
      <circle cx={82} cy={72} r={60} fill={SAND} />
      <Leaf x={40} y={104} angle={-150} scale={0.7} fill={SAGE_LIGHT} stroke={FOREST_2} />
      <Leaf x={124} y={104} angle={-30} scale={0.7} fill={SAGE} stroke={FOREST_2} />
      <circle cx={82} cy={70} r={38} fill={CREAM} stroke={FOREST_2} strokeWidth={2} />
      <circle cx={82} cy={70} r={31} fill="none" stroke={SAGE_LIGHT} strokeWidth={2} />
      {[0, 90, 180, 270].map((a) => (
        <path key={a} d="M82 44 v6" stroke={FOREST_2} strokeWidth={2.4} strokeLinecap="round" transform={`rotate(${a} 82 70)`} />
      ))}
      <path d="M82 70 V52" stroke={FOREST} strokeWidth={3.4} strokeLinecap="round" />
      <path d="M82 70 L96 78" stroke={GOLD} strokeWidth={3.4} strokeLinecap="round" />
      <circle cx={82} cy={70} r={4} fill={FOREST} />
    </Svg>
  );
}

/** Shield with a heart: safety and moderation. */
export function ShieldArt(props: Props) {
  return (
    <Svg viewBox="0 0 160 140" {...props}>
      <circle cx={82} cy={72} r={60} fill={MINT} />
      <path d="M82 22 L122 36 V68 C122 94 104 112 82 122 C60 112 42 94 42 68 V36 Z" fill={SAGE} stroke={FOREST_2} strokeWidth={1.8} strokeLinejoin="round" />
      <path d="M82 30 L114 41 V68 C114 89 100 104 82 113 Z" fill="#ffffff" opacity={0.28} />
      <path d="M82 92 C70 82 62 75 62 66 C62 59 67 55 72 55 C77 55 80 58 82 61 C84 58 87 55 92 55 C97 55 102 59 102 66 C102 75 94 82 82 92 Z" fill={BLUSH} stroke={BLUSH_DARK} strokeWidth={1.4} />
    </Svg>
  );
}

/** A flag planted on a small hill: reports. */
export function FlagArt(props: Props) {
  return (
    <Svg viewBox="0 0 160 140" {...props}>
      <circle cx={84} cy={70} r={60} fill={SAND} />
      <path d="M24 122 C50 98 112 96 146 122 Z" fill={SAGE_LIGHT} />
      <path d="M70 106 V30" stroke={FOREST} strokeWidth={3.4} strokeLinecap="round" />
      <path d="M72 32 C88 26 100 40 118 32 V64 C100 72 88 58 72 64 Z" fill={GOLD} stroke={FOREST_2} strokeWidth={1.5} strokeLinejoin="round" />
      <path d="M78 44 C90 40 98 50 110 45" stroke="#ffffff" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.6} />
      <Leaf x={84} y={108} angle={-25} scale={0.55} fill={SAGE} stroke={FOREST_2} />
    </Svg>
  );
}

/** A small stack of books with a sprout: published guides. */
export function BooksArt(props: Props) {
  return (
    <Svg viewBox="0 0 160 140" {...props}>
      <circle cx={82} cy={72} r={60} fill={MINT} />
      <rect x={34} y={96} width={96} height={18} rx={4} fill={SAGE} stroke={FOREST_2} strokeWidth={1.5} />
      <rect x={42} y={78} width={86} height={18} rx={4} fill={BLUSH} stroke={BLUSH_DARK} strokeWidth={1.5} />
      <rect x={38} y={60} width={80} height={18} rx={4} fill={GOLD} stroke={FOREST_2} strokeWidth={1.5} />
      <g stroke="#ffffff" strokeWidth={2} opacity={0.65} strokeLinecap="round">
        <path d="M46 105 h70" />
        <path d="M52 87 h60" />
        <path d="M48 69 h56" />
      </g>
      <path d="M92 60 C92 48 92 40 92 30" stroke={FOREST_2} strokeWidth={2.4} strokeLinecap="round" />
      <Leaf x={92} y={42} angle={-150} scale={0.6} fill={SAGE_LIGHT} stroke={FOREST_2} />
      <Leaf x={92} y={34} angle={-35} scale={0.65} fill={SAGE} stroke={FOREST_2} />
    </Svg>
  );
}

/** Notepad and pencil: drafts and notes. */
export function NotebookArt(props: Props) {
  return (
    <Svg viewBox="0 0 160 140" {...props}>
      <circle cx={82} cy={72} r={60} fill={SAND} />
      <rect x={44} y={30} width={74} height={92} rx={10} fill={CREAM} stroke={FOREST_2} strokeWidth={1.6} />
      {[44, 58, 72, 86, 100].map((y) => (
        <circle key={y} cx={44} cy={y} r={3.2} fill={FOREST_2} />
      ))}
      <g stroke={SAGE} strokeWidth={2.6} strokeLinecap="round">
        <path d="M58 50 h44" />
        <path d="M58 64 h36" />
        <path d="M58 78 h40" />
        <path d="M58 92 h24" />
      </g>
      <g transform="rotate(40 116 82)">
        <rect x={110} y={44} width={12} height={62} rx={3} fill={GOLD} stroke={FOREST_2} strokeWidth={1.4} />
        <path d="M110 106 L116 118 L122 106 Z" fill={CREAM} stroke={FOREST_2} strokeWidth={1.4} strokeLinejoin="round" />
        <rect x={110} y={44} width={12} height={9} rx={3} fill={BLUSH_DARK} />
      </g>
    </Svg>
  );
}

/** Bookmark ribbon with a heart: saved by students. */
export function BookmarkArt(props: Props) {
  return (
    <Svg viewBox="0 0 160 140" {...props}>
      <circle cx={82} cy={72} r={60} fill={MINT} />
      <rect x={42} y={40} width={84} height={70} rx={8} fill={CREAM} stroke={FOREST_2} strokeWidth={1.5} transform="rotate(-8 84 75)" />
      <g stroke={SAGE_LIGHT} strokeWidth={2.6} strokeLinecap="round" transform="rotate(-8 84 75)">
        <path d="M54 60 h40" />
        <path d="M54 74 h52" />
        <path d="M54 88 h34" />
      </g>
      <path d="M96 22 H124 V96 L110 84 L96 96 Z" fill={BLUSH} stroke={BLUSH_DARK} strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M110 64 C104 59 100 56 100 51 C100 48 102 46 105 46 C107 46 109 47 110 49 C111 47 113 46 115 46 C118 46 120 48 120 51 C120 56 116 59 110 64 Z" fill="#ffffff" opacity={0.85} />
    </Svg>
  );
}

/** A heart held by two leaves: care, most loved. */
export function HeartArt(props: Props) {
  return (
    <Svg viewBox="0 0 160 140" {...props}>
      <circle cx={82} cy={72} r={60} fill={SAND} />
      <Leaf x={82} y={116} angle={-140} scale={1.05} fill={SAGE_LIGHT} stroke={FOREST_2} />
      <Leaf x={82} y={116} angle={-40} scale={1.05} fill={SAGE} stroke={FOREST_2} />
      <path d="M82 104 C62 88 48 76 48 60 C48 48 56 40 66 40 C74 40 79 45 82 50 C85 45 90 40 98 40 C108 40 116 48 116 60 C116 76 102 88 82 104 Z" fill={BLUSH} stroke={BLUSH_DARK} strokeWidth={1.8} />
      <path d="M62 56 C62 50 66 47 70 47" stroke="#ffffff" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.7} />
    </Svg>
  );
}

/** Rosette with a tick: completed. */
export function RosetteArt(props: Props) {
  const points = Array.from({ length: 12 }, (_, i) => i * 30);
  return (
    <Svg viewBox="0 0 160 140" {...props}>
      <circle cx={82} cy={70} r={60} fill={MINT} />
      <path d="M64 92 L54 126 L68 118 L76 130 L84 96 Z" fill={SAGE} stroke={FOREST_2} strokeWidth={1.4} strokeLinejoin="round" />
      <path d="M100 92 L110 126 L96 118 L88 130 L80 96 Z" fill={SAGE_LIGHT} stroke={FOREST_2} strokeWidth={1.4} strokeLinejoin="round" />
      <g>
        {points.map((a) => (
          <circle key={a} cx={82} cy={30} r={10} fill={GOLD} transform={`rotate(${a} 82 66)`} />
        ))}
      </g>
      <circle cx={82} cy={66} r={30} fill={GOLD} stroke={FOREST_2} strokeWidth={1.6} />
      <circle cx={82} cy={66} r={22} fill={CREAM} />
      <path d="M72 66 l7 7 13 -14" fill="none" stroke={FOREST} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

/** An empty chair: a missed (no-show) session. */
export function ChairArt(props: Props) {
  return (
    <Svg viewBox="0 0 160 140" {...props}>
      <circle cx={82} cy={70} r={60} fill={SAND} />
      <ellipse cx={82} cy={124} rx={48} ry={6} fill={SAND_DARK} />
      <rect x={56} y={30} width={52} height={50} rx={14} fill={SAGE} stroke={FOREST_2} strokeWidth={1.6} />
      <rect x={48} y={76} width={68} height={18} rx={9} fill={SAGE_LIGHT} stroke={FOREST_2} strokeWidth={1.6} />
      <g stroke={FOREST_2} strokeWidth={3.4} strokeLinecap="round">
        <path d="M56 94 L50 122" />
        <path d="M108 94 L114 122" />
      </g>
      <Leaf x={120} y={60} angle={-60} scale={0.55} fill={SAGE_LIGHT} stroke={FOREST_2} />
    </Svg>
  );
}

/** A calendar page with a cross: cancelled. */
export function CalendarCrossArt(props: Props) {
  return (
    <Svg viewBox="0 0 160 140" {...props}>
      <circle cx={82} cy={70} r={60} fill={MINT} />
      <rect x={40} y={34} width={84} height={80} rx={12} fill={CREAM} stroke={FOREST_2} strokeWidth={1.6} />
      <path d="M40 46 a12 12 0 0 1 12 -12 h60 a12 12 0 0 1 12 12 v10 h-84 Z" fill={BLUSH_DARK} />
      <g stroke={FOREST_2} strokeWidth={3} strokeLinecap="round">
        <path d="M60 28 v12" />
        <path d="M104 28 v12" />
      </g>
      <g stroke={BLUSH_DARK} strokeWidth={5} strokeLinecap="round">
        <path d="M70 72 l24 24" />
        <path d="M94 72 l-24 24" />
      </g>
    </Svg>
  );
}

/** Rising bars with a sprout: totals and growth. */
export function ChartArt(props: Props) {
  return (
    <Svg viewBox="0 0 160 140" {...props}>
      <circle cx={82} cy={70} r={60} fill={SAND} />
      <path d="M34 118 H134" stroke={FOREST_2} strokeWidth={2} strokeLinecap="round" />
      <rect x={44} y={86} width={18} height={32} rx={5} fill={SAGE_LIGHT} stroke={FOREST_2} strokeWidth={1.4} />
      <rect x={70} y={70} width={18} height={48} rx={5} fill={SAGE} stroke={FOREST_2} strokeWidth={1.4} />
      <rect x={96} y={52} width={18} height={66} rx={5} fill={GOLD} stroke={FOREST_2} strokeWidth={1.4} />
      <path d="M105 52 C105 42 105 34 105 26" stroke={FOREST_2} strokeWidth={2.2} strokeLinecap="round" />
      <Leaf x={105} y={34} angle={-150} scale={0.5} fill={SAGE_LIGHT} stroke={FOREST_2} />
      <Leaf x={105} y={28} angle={-35} scale={0.55} fill={SAGE} stroke={FOREST_2} />
    </Svg>
  );
}
