import Link from "next/link";
import { Avatar } from "@/components/chat/Avatar";
import { ShieldIcon } from "@/components/chat/Icons";
import { PostActions } from "./PostActions";

/** Twitter-style short time: "now", "5m", "3h", "2d", then "9 Dec". */
export function shortAgo(d: Date, now = new Date()): string {
  const s = Math.max(0, (now.getTime() - d.getTime()) / 1000);
  if (s < 60) return "now";
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  if (s < 7 * 86400) return `${Math.floor(s / 86400)}d`;
  const opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", timeZone: "Africa/Accra" };
  if (d.getFullYear() !== now.getFullYear()) opts.year = "numeric";
  return new Intl.DateTimeFormat("en-GB", opts).format(d);
}

export const hashtag = (topic: string) =>
  `#${topic.split(/[\s-]+/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join("")}`;

/** Anonymous avatar: the pseudonym's initials (never a photo), or a shield for staff. */
export function TwAvatar({ name, staff, seed, big = false }: { name: string; staff: boolean; seed: string; big?: boolean }) {
  if (staff) {
    return (
      <span className={`tw-av tw-av-staff${big ? " tw-av-big" : ""}`} aria-hidden>
        <ShieldIcon size={big ? 22 : 18} />
      </span>
    );
  }
  return <Avatar name={name} seed={seed} photo={false} className={`tw-av${big ? " tw-av-big" : ""}`} />;
}

/** Hide the stored title when it's just the start of the body (posts written without a title). */
export function showTitle(title: string, body: string) {
  const t = title.replace(/\.\.\.$/, "").trim();
  return t.length > 0 && !body.trim().startsWith(t);
}

export type PostView = {
  id: string;
  name: string;
  staff: boolean;
  seed: string;
  createdAt: Date;
  topic: string;
  title: string;
  body: string;
  likes: number;
  liked: boolean;
  replies: number;
  canReport: boolean;
  badges?: React.ReactNode;
};

/** One post in the feed. The whole row opens the thread; the action bar sits above that link. */
export function PostRow({ p }: { p: PostView }) {
  const href = `/community/${p.id}`;
  return (
    <article className="tw-post">
      <Link href={href} className="tw-post-link" aria-label={`Open post by ${p.name}`} />
      <TwAvatar name={p.name} staff={p.staff} seed={p.seed} />
      <div className="tw-main">
        <div className="tw-head">
          <strong className={p.staff ? "tw-staff" : ""}>{p.name}</strong>
          {p.staff && <span className="tw-verified" title="ATU Counselling Unit"><ShieldIcon size={13} /></span>}
          <Link href={`/community?topic=${encodeURIComponent(p.topic)}`} className="tw-tag">{hashtag(p.topic)}</Link>
          <span className="tw-sep">·</span>
          <time dateTime={p.createdAt.toISOString()}>{shortAgo(p.createdAt)}</time>
          {p.badges}
        </div>
        {showTitle(p.title, p.body) && <p className="tw-title">{p.title}</p>}
        <p className="tw-text">{p.body.length > 420 ? `${p.body.slice(0, 420).trimEnd()}…` : p.body}</p>
        {p.body.length > 420 && <span className="tw-more-link">Show more</span>}
        <PostActions threadId={p.id} href={href} replies={p.replies} likes={p.likes} liked={p.liked} canReport={p.canReport} />
      </div>
    </article>
  );
}
