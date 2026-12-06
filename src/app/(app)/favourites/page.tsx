import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { ResourceCard } from "@/components/ResourceCard";
import { EmptyState } from "@/components/Illustrations";
import { PageHero } from "@/components/PageHero";
import { BookmarkIcon } from "@/components/chat/Icons";

export default async function FavouritesPage() {
  const user = await requireUser();
  const favourites = await prisma.favourite.findMany({
    where: { userId: user.id },
    include: { resource: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="stack">
      <PageHero
        eyebrow="Your library"
        icon={<BookmarkIcon size={15} />}
        title="Saved resources"
        text="Guides you saved to come back to."
        art="plant"
        tone="sand"
      />
      {favourites.length === 0 && (
        <section className="card">
          <EmptyState art="plant" title="Nothing saved yet" text="Save guides you want to come back to and they'll appear here.">
            <Link href="/resources" className="btn">Browse resources</Link>
          </EmptyState>
        </section>
      )}
      <div className="bento resource-bento">
        {favourites.map(({ resource: r }) => (
          <ResourceCard key={r.id} r={r} />
        ))}
      </div>
    </div>
  );
}
