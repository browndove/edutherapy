import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { RESOURCE_CATEGORIES } from "@/lib/constants";
import { fmtDateTime } from "@/lib/format";
import type { ResourceValues } from "@/lib/resource-form";
import { PageHero } from "@/components/PageHero";
import { ExternalLinkIcon, PencilIcon } from "@/components/chat/Icons";
import { ResourceEditor } from "../ResourceEditor";
import { ConfirmDelete } from "../ConfirmDelete";

export default async function EditResourcePage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser(["ADMIN"]);
  const { id } = await params;
  const r = await prisma.resource.findUnique({
    where: { id },
    include: { _count: { select: { favourites: true } } },
  });
  if (!r) notFound();

  const initial: ResourceValues = {
    title: r.title,
    category: r.category,
    type: r.type === "VIDEO" ? "VIDEO" : "ARTICLE",
    durationMinutes: String(r.durationMinutes),
    summary: r.summary,
    body: r.body,
    url: r.url ?? "",
    status: r.published ? "publish" : "draft",
  };
  // Older resources might use a category that's since been renamed; keep it selectable.
  const categories = RESOURCE_CATEGORIES.includes(r.category) ? RESOURCE_CATEGORIES : [...RESOURCE_CATEGORIES, r.category];

  return (
    <div className="stack">
      <PageHero
        back={{ href: "/admin/resources", label: "All resources" }}
        eyebrow={r.published ? "Published resource" : "Draft"}
        icon={<PencilIcon size={15} />}
        title={r.title}
        text="Edits go live as soon as you save a published resource. The web address stays the same, so students' saved links keep working."
        art="reading"
        tone="sand"
      />
      <ResourceEditor
        id={r.id}
        slug={r.slug}
        initial={initial}
        categories={categories}
        aside={
          <>
            <section className="tile editor-details">
              <h2 className="tile-title">Details</h2>
              <dl className="detail-list">
                <div><dt>Created</dt><dd>{fmtDateTime(r.createdAt)}</dd></div>
                <div><dt>Last saved</dt><dd>{fmtDateTime(r.updatedAt ?? r.createdAt)}</dd></div>
                <div><dt>Saved by</dt><dd>{r._count.favourites} student{r._count.favourites === 1 ? "" : "s"}</dd></div>
                <div><dt>Address</dt><dd className="mono">/resources/{r.slug}</dd></div>
              </dl>
              {r.published && (
                <Link href={`/resources/${r.slug}`} target="_blank" rel="noopener" className="btn btn-small btn-outline">
                  <ExternalLinkIcon /> View as a student
                </Link>
              )}
            </section>
            <section className="tile editor-danger">
              <h2 className="tile-title">Delete this resource</h2>
              <p className="small muted" style={{ margin: 0 }}>
                This removes it for everyone, including students who saved it. To take it down for a while, choose Draft instead.
              </p>
              <ConfirmDelete id={r.id} title={r.title} saves={r._count.favourites} />
            </section>
          </>
        }
      />
    </div>
  );
}
