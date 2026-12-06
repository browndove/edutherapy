import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { toggleFavourite } from "@/actions/resources";
import { ArrowLeftIcon, BookmarkCheckIcon, BookmarkIcon, ClockIcon } from "@/components/chat/Icons";
import { ReadingArt, Watermark } from "@/components/Illustrations";

export default async function ResourcePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await getCurrentUser();
  const resource = await prisma.resource.findUnique({ where: { slug } });
  if (!resource || (!resource.published && user?.role !== "ADMIN")) notFound();

  const saved = user
    ? Boolean(await prisma.favourite.findUnique({ where: { userId_resourceId: { userId: user.id, resourceId: resource.id } } }))
    : false;

  return (
    <article className="stack">
      <div className="page-head">
        <Link href="/resources" className="back-link"><ArrowLeftIcon /> All resources</Link>
      </div>
      <section className="hero-card" style={{ minHeight: 0 }}>
        <Watermark corner="tr" size={240} />
        <div>
        <span className="badge badge-primary">{resource.category}</span>
        <h1 style={{ marginTop: "0.5rem" }}>{resource.title}</h1>
        <p>{resource.summary}</p>
        <div className="resource-meta" style={{ paddingTop: "0.75rem" }}>
          <span><ClockIcon size={14} /> {resource.durationMinutes} min</span>
        </div>
        </div>
        <ReadingArt className="hero-art" />
      </section>

      <div className="bento">
        <div className="card prose span-8">
          {resource.body.split(/\n\s*\n/).map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
        <div className="span-4 bento-start" style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>
          {(user || resource.url) && (
            <section className="tile">
              <h3 className="tile-title">Keep it handy</h3>
              {user && (
                <form action={toggleFavourite}>
                  <input type="hidden" name="resourceId" value={resource.id} />
                  <button type="submit" className="btn btn-small btn-outline">{saved ? <><BookmarkCheckIcon /> Saved</> : <><BookmarkIcon size={16} /> Save for later</>}</button>
                </form>
              )}
              {resource.url && (
                <a href={resource.url} target="_blank" rel="noreferrer" className="btn btn-small">
                  {resource.type === "VIDEO" ? "Watch the video" : "Open the link"}
                </a>
              )}
            </section>
          )}
          <section className="tile tile-forest">
            <Watermark corner="br" size={160} />
            <h3 className="tile-title">You don&apos;t have to manage alone</h3>
            <p className="small" style={{ margin: 0 }}>Reading helps, and so does talking to someone who listens.</p>
            <div className="tile-foot">
              <Link href={user ? "/counsellors" : "/signup"} className="btn btn-light btn-small">Talk to a counsellor</Link>
            </div>
          </section>
        </div>
      </div>
    </article>
  );
}
