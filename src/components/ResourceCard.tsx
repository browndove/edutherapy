import Link from "next/link";
import { CalmHills, FlowerArt, LotusArt, MeditatingFigure, MugArt, PlantArt, ReadingArt, SunPathArt, TalkingArt } from "@/components/Illustrations";
import { BookIcon, ClockIcon, PlayIcon } from "@/components/chat/Icons";

const COVERS = [ReadingArt, LotusArt, MugArt, PlantArt, TalkingArt, FlowerArt, SunPathArt, MeditatingFigure, CalmHills];

/** Each category gets its own picture, so two guides side by side don't share a cover. */
const BY_CATEGORY: Record<string, (typeof COVERS)[number]> = {
  stress: SunPathArt,
  sleep: MugArt,
  anxiety: LotusArt,
  exercises: MeditatingFigure,
  relationships: PlantArt,
  "getting help": TalkingArt,
  mood: FlowerArt,
};

/** Picks a resource's picture (by category, else from the slug) and a background tint. */
export function pickCover(slug: string, category: string) {
  let h = 0;
  for (const ch of slug) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return { Cover: BY_CATEGORY[category.toLowerCase()] ?? COVERS[h % COVERS.length], tint: `cover-${h % 4}` };
}

/** The illustrated cover strip at the top of a resource card. */
export function ResourceCover({ slug, category }: { slug: string; category: string }) {
  const { Cover, tint } = pickCover(slug, category);
  return (
    <div className={`resource-cover ${tint}`}>
      <Cover />
    </div>
  );
}

/** Resource card with an illustrated cover, picked by category (or from the slug for other categories). */
export function ResourceCard({
  r,
}: {
  r: { slug: string; title: string; summary: string; category: string; type: string; durationMinutes: number };
}) {
  return (
    <Link href={`/resources/${r.slug}`} className="card resource-card">
      <ResourceCover slug={r.slug} category={r.category} />
      <span><span className="badge badge-primary">{r.category}</span></span>
      <h3>{r.title}</h3>
      <p className="muted small" style={{ margin: 0 }}>{r.summary}</p>
      <div className="resource-meta">
        <span>{r.type === "VIDEO" ? <PlayIcon size={13} /> : <BookIcon size={13} />} {r.type === "VIDEO" ? "Video" : "Article"}</span>
        <span><ClockIcon size={13} /> {r.durationMinutes} min</span>
      </div>
    </Link>
  );
}

/** Small square thumbnail with the same picture as the resource's card. */
export function ResourceThumb({ slug, category, muted = false }: { slug: string; category: string; muted?: boolean }) {
  const { Cover, tint } = pickCover(slug, category);
  return (
    <span className={`resource-thumb ${tint}${muted ? " muted" : ""}`} aria-hidden="true">
      <Cover />
    </span>
  );
}
