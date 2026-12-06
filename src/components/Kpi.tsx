import Link from "next/link";
import type { ReactNode } from "react";
import { GlassIcon, type GlassName } from "@/components/GlassIcon";
import {
  BookmarkArt,
  BooksArt,
  CalendarArt,
  CalendarCrossArt,
  ChairArt,
  ChartArt,
  ClockArt,
  ConversationArt,
  FlagArt,
  GroupArt,
  HeartArt,
  IdCardArt,
  LockArt,
  LotusArt,
  NotebookArt,
  PlantArt,
  RosetteArt,
  ShieldArt,
  Watermark,
} from "@/components/Illustrations";

const ART = {
  group: GroupArt,
  idcard: IdCardArt,
  lock: LockArt,
  clock: ClockArt,
  shield: ShieldArt,
  flag: FlagArt,
  books: BooksArt,
  notebook: NotebookArt,
  bookmark: BookmarkArt,
  heart: HeartArt,
  rosette: RosetteArt,
  chair: ChairArt,
  cancel: CalendarCrossArt,
  chart: ChartArt,
  calendar: CalendarArt,
  plant: PlantArt,
  chat: ConversationArt,
  lotus: LotusArt,
};
export type KpiArt = keyof typeof ART;

/**
 * A number tile: glass icon, big value, label, a small illustration in the corner
 * and a faint botanical watermark. Becomes a link when `href` is given.
 */
export function Kpi({
  tone = 1,
  icon,
  value,
  label,
  art,
  href,
  active,
  className = "",
  small,
}: {
  tone?: 1 | 2 | 3 | 4 | 5 | 6 | "dark";
  icon: GlassName;
  value: ReactNode;
  label: ReactNode;
  art: KpiArt;
  href?: string;
  active?: boolean;
  className?: string;
  /** Use for text values (a title rather than a number). */
  small?: boolean;
}) {
  const Art = ART[art];
  const cls = `stat kpi ${tone === "dark" ? "stat-dark" : `stat-${tone}`} has-art${href ? " stat-link" : ""}${active ? " is-active" : ""} ${className}`.trim();
  const body = (
    <>
      <Watermark corner="tr" size={130} />
      <Art className="kpi-art" />
      <span className="stat-icon"><GlassIcon name={icon} size={22} tone={tone === "dark" ? "light" : "dark"} /></span>
      <strong className={small ? "stat-text" : undefined}>{value}</strong>
      <span className="kpi-label">{label}</span>
    </>
  );
  return href ? (
    <Link href={href} className={cls} aria-current={active ? "true" : undefined}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}
