import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { RESOURCE_CATEGORIES } from "@/lib/constants";
import { ResourceCard } from "@/components/ResourceCard";
import { EmptyState } from "@/components/Illustrations";
import { BookIcon, SearchIcon } from "@/components/chat/Icons";
import { PageHero } from "@/components/PageHero";

export default async function ResourcesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const { category, q } = await searchParams;
  const activeCategory = category && RESOURCE_CATEGORIES.includes(category) ? category : undefined;
  const query = (q ?? "").trim().slice(0, 80);

  const where: Prisma.ResourceWhereInput = { published: true };
  if (activeCategory) where.category = activeCategory;
  if (query) {
    where.OR = [
      { title: { contains: query, mode: "insensitive" } },
      { summary: { contains: query, mode: "insensitive" } },
    ];
  }
  const resources = await prisma.resource.findMany({ where, orderBy: { createdAt: "desc" } });

  return (
    <div className="stack">
      <PageHero
        eyebrow="Self-help library"
        icon={<BookIcon size={15} />}
        title="Resources"
        text="Short, practical guides on looking after yourself as a student, from exam stress to sleep."
        art="mug"
        tone="sand"
      />

      <form className="row" action="/resources">
        {activeCategory && <input type="hidden" name="category" value={activeCategory} />}
        <div className="chat-search" style={{ margin: 0, flex: "1 1 260px", maxWidth: 420 }}>
          <SearchIcon />
          <input type="text" name="q" defaultValue={query} placeholder="Search guides, e.g. sleep" aria-label="Search resources" />
        </div>
        <button type="submit" className="btn btn-small">Search</button>
      </form>

      <div className="pill-row filter-scroll">
        <Link href="/resources" className={`pill${!activeCategory ? " active" : ""}`}>All</Link>
        {RESOURCE_CATEGORIES.map((c) => (
          <Link key={c} href={`/resources?category=${encodeURIComponent(c)}`} className={`pill${activeCategory === c ? " active" : ""}`}>
            {c}
          </Link>
        ))}
      </div>

      {resources.length === 0 && (
        <section className="card">
          <EmptyState art="reading" title="No resources found" text="Try a different search or category." />
        </section>
      )}
      <div className="bento resource-bento">
        {resources.map((r) => (
          <ResourceCard key={r.id} r={r} />
        ))}
      </div>
    </div>
  );
}
