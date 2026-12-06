import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { timeAgo } from "@/lib/format";
import { RESOURCE_CATEGORIES } from "@/lib/constants";
import { setResourcePublished } from "@/actions/resources";
import { SubmitButton } from "@/components/SubmitButton";
import { PageHero } from "@/components/PageHero";
import { EmptyState } from "@/components/Illustrations";

import { ResourceThumb } from "@/components/ResourceCard";
import {
  BookIcon,
  BookmarkIcon,
  CheckIcon,
  ExternalLinkIcon,
  EyeIcon,
  EyeOffIcon,
  FileIcon,
  PencilIcon,
  PlayIcon,
  PlusIcon,
  SearchIcon,
} from "@/components/chat/Icons";
import { ConfirmDelete } from "./ConfirmDelete";
import { Kpi } from "@/components/Kpi";

const SAVED: Record<string, string> = {
  published: "Resource published. Students can now find it.",
  draft: "Draft saved. Only administrators can see it until you publish it.",
  updated: "Changes saved.",
  deleted: "Resource deleted.",
};

type Status = "all" | "published" | "draft";

export default async function AdminResources({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; q?: string; status?: string; category?: string }>;
}) {
  await requireUser(["ADMIN"]);
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const status: Status = sp.status === "published" || sp.status === "draft" ? sp.status : "all";
  const category = RESOURCE_CATEGORIES.includes(sp.category ?? "") ? (sp.category as string) : "";

  // The library is small (dozens of guides), so load it once and filter here; the counts stay accurate.
  const all = await prisma.resource.findMany({
    orderBy: { updatedAt: "desc" },
    include: { _count: { select: { favourites: true } } },
  });
  const published = all.filter((r) => r.published);
  const drafts = all.filter((r) => !r.published);
  const totalSaves = all.reduce((n, r) => n + r._count.favourites, 0);
  const mostSaved = [...all].sort((a, b) => b._count.favourites - a._count.favourites)[0];

  const needle = q.toLowerCase();
  const shown = all.filter(
    (r) =>
      (status === "all" || (status === "published" ? r.published : !r.published)) &&
      (!category || r.category === category) &&
      (!needle || r.title.toLowerCase().includes(needle) || r.summary.toLowerCase().includes(needle)),
  );

  /** Build a library URL that keeps the current search and filters. */
  const href = (over: Partial<{ q: string; status: Status; category: string }>) => {
    const p = new URLSearchParams();
    const next = { q, status, category, ...over };
    if (next.q) p.set("q", next.q);
    if (next.status !== "all") p.set("status", next.status);
    if (next.category) p.set("category", next.category);
    const s = p.toString();
    return `/admin/resources${s ? `?${s}` : ""}`;
  };
  const filtering = Boolean(q || category || status !== "all");

  return (
    <div className="bento">
      <div className="span-12">
        <PageHero
          eyebrow="Administration"
          icon={<FileIcon size={15} />}
          title="Manage resources"
          text="Write, edit and publish the guides students read. Use plain language and link only to trusted sources."
          art="reading"
          tone="sand"
          actions={
            <Link href="/admin/resources/new" className="btn">
              <PlusIcon size={16} /> New resource
            </Link>
          }
        />
      </div>

      {sp.saved && SAVED[sp.saved] && (
        <p className="form-ok span-12" role="status"><CheckIcon size={16} /> {SAVED[sp.saved]}</p>
      )}

      <Kpi className="span-3" tone={1} icon="book" art="books" value={published.length} label="Published" href={href({ status: "published" })} active={status === "published"} />
      <Kpi className="span-3" tone={2} icon="notebook" art="notebook" value={drafts.length} label={`Draft${drafts.length === 1 ? "" : "s"}`} href={href({ status: "draft" })} active={status === "draft"} />
      <Kpi className="span-3" tone={3} icon="bookmark" art="bookmark" value={totalSaves} label="Saves by students" />
      <Kpi
        className="span-3"
        tone={4}
        icon="heart"
        art="heart"
        small
        value={mostSaved && mostSaved._count.favourites > 0 ? mostSaved.title : "Nothing yet"}
        label={`Most saved${mostSaved && mostSaved._count.favourites > 0 ? ` · ${mostSaved._count.favourites} saves` : ""}`}
      />

      <section className="tile span-12 library">
        <div className="library-head">
          <h2 className="tile-title">Library <span className="muted small">{shown.length === all.length ? `${all.length} resources` : `${shown.length} of ${all.length}`}</span></h2>
          <form className="library-search" role="search" action="/admin/resources">
            <SearchIcon />
            <label htmlFor="lib-q" className="sr-only">Search resources</label>
            <input id="lib-q" name="q" type="search" defaultValue={q} placeholder="Search titles and summaries" />
            {status !== "all" && <input type="hidden" name="status" value={status} />}
            {category && <input type="hidden" name="category" value={category} />}
          </form>
        </div>

        <div className="library-filters">
          <nav className="pill-row" aria-label="Filter by status">
            <Link href={href({ status: "all" })} className={`pill${status === "all" ? " active" : ""}`} aria-current={status === "all" ? "page" : undefined}>All <b>{all.length}</b></Link>
            <Link href={href({ status: "published" })} className={`pill${status === "published" ? " active" : ""}`} aria-current={status === "published" ? "page" : undefined}>Published <b>{published.length}</b></Link>
            <Link href={href({ status: "draft" })} className={`pill${status === "draft" ? " active" : ""}`} aria-current={status === "draft" ? "page" : undefined}>Drafts <b>{drafts.length}</b></Link>
          </nav>
          <nav className="pill-row filter-scroll" aria-label="Filter by category">
            <Link href={href({ category: "" })} className={`pill pill-soft${!category ? " active" : ""}`}>Any category</Link>
            {RESOURCE_CATEGORIES.map((c) => (
              <Link key={c} href={href({ category: c })} className={`pill pill-soft${category === c ? " active" : ""}`}>{c}</Link>
            ))}
          </nav>
        </div>

        {all.length === 0 ? (
          <EmptyState
            art="reading"
            title="No resources yet"
            text="Write the first guide students will see."
          >
            <Link href="/admin/resources/new" className="btn"><PlusIcon size={16} /> New resource</Link>
          </EmptyState>
        ) : shown.length === 0 ? (
          <EmptyState
            art="reading"
            title="Nothing matches"
            text="Try another search, or clear the filters."
          >
            <Link href="/admin/resources" className="btn btn-outline">Clear filters</Link>
          </EmptyState>
        ) : (
          <ul className="lib-list">
            {shown.map((r) => (
              <li key={r.id} className={`lib-row${r.published ? "" : " is-draft"}`}>
                <ResourceThumb slug={r.slug} category={r.category} muted={!r.published} />
                <div className="lib-main">
                  <Link href={`/admin/resources/${r.id}`} className="lib-title">{r.title}</Link>
                  <p className="lib-summary">{r.summary}</p>
                  <div className="lib-meta">
                    <span className="badge badge-primary">{r.category}</span>
                    <span>{r.type === "VIDEO" ? <PlayIcon size={13} /> : <BookIcon size={13} />} {r.type === "VIDEO" ? "Video" : "Article"} · {r.durationMinutes} min</span>
                    <span><BookmarkIcon size={13} /> {r._count.favourites} save{r._count.favourites === 1 ? "" : "s"}</span>
                    <span>Updated {timeAgo(r.updatedAt ?? r.createdAt)}</span>
                  </div>
                </div>
                <span className={`badge ${r.published ? "badge-completed" : "badge-draft"}`}>{r.published ? "Published" : "Draft"}</span>
                <div className="lib-actions">
                  <Link href={`/admin/resources/${r.id}`} className="btn btn-small btn-outline"><PencilIcon size={14} /> Edit</Link>
                  <form action={setResourcePublished}>
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="published" value={r.published ? "false" : "true"} />
                    <SubmitButton className="btn btn-small btn-ghost" pendingText="...">
                      {r.published ? <><EyeOffIcon size={14} /> Hide</> : <><EyeIcon size={14} /> Publish</>}
                    </SubmitButton>
                  </form>
                  {r.published && (
                    <Link href={`/resources/${r.slug}`} className="btn btn-small btn-ghost btn-icon" target="_blank" rel="noopener" aria-label={`View ${r.title} as a student (opens in a new tab)`} title="View as a student">
                      <ExternalLinkIcon />
                    </Link>
                  )}
                  <ConfirmDelete id={r.id} title={r.title} saves={r._count.favourites} compact />
                </div>
              </li>
            ))}
          </ul>
        )}
        {filtering && shown.length > 0 && (
          <p className="small muted" style={{ margin: 0 }}>
            Showing filtered results. <Link href="/admin/resources">Clear filters</Link>
          </p>
        )}
      </section>
    </div>
  );
}
