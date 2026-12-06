import Link from "next/link";
import type { ReactNode } from "react";
import { CalendarArt, CalmHills, ConversationArt, FlowerArt, LotusArt, MeditatingFigure, MugArt, PlantArt, ReadingArt, SunPathArt, TalkingArt, Watermark } from "@/components/Illustrations";
import { ArrowLeftIcon } from "@/components/chat/Icons";

const ART = {
  flower: FlowerArt,
  figure: MeditatingFigure,
  calendar: CalendarArt,
  chat: ConversationArt,
  reading: ReadingArt,
  hills: CalmHills,
  plant: PlantArt,
  lotus: LotusArt,
  talking: TalkingArt,
  path: SunPathArt,
  mug: MugArt,
};

/**
 * The header card at the top of every page: eyebrow, title, short description,
 * optional actions on the right and an illustration with a faint botanical watermark.
 */
export function PageHero({
  eyebrow,
  icon,
  title,
  text,
  art,
  actions,
  back,
  tone = "sage",
}: {
  eyebrow?: string;
  icon?: ReactNode;
  title: ReactNode;
  text?: ReactNode;
  art?: keyof typeof ART;
  actions?: ReactNode;
  back?: { href: string; label: string };
  tone?: "sage" | "sand" | "forest";
}) {
  const Art = art ? ART[art] : null;
  return (
    <section className={`page-hero page-hero-${tone}`}>
      {/* The leafy watermark only when there is no illustration, so the two never overlap */}
      {!art && <Watermark corner="tr" size={240} />}
      <div className="page-hero-text">
        {back && (
          <Link href={back.href} className="back-link">
            <ArrowLeftIcon /> {back.label}
          </Link>
        )}
        {eyebrow && (
          <span className="eyebrow">
            {icon}
            {eyebrow}
          </span>
        )}
        <h1>{title}</h1>
        {text && <p>{text}</p>}
        {actions && <div className="row page-hero-actions">{actions}</div>}
      </div>
      {Art && (
        <div className={`page-hero-art-wrap${art === "hills" || art === "path" ? " is-scene" : ""}`} aria-hidden>
          <Art className="page-hero-art" />
        </div>
      )}
    </section>
  );
}
