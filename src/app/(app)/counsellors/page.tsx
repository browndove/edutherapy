import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { WEEKDAYS } from "@/lib/format";
import { CRISIS_MESSAGE } from "@/lib/crisis";
import { startConversation } from "@/actions/messages";
import { Avatar } from "@/components/chat/Avatar";
import { EmptyState } from "@/components/Illustrations";
import { PageHero } from "@/components/PageHero";
import { GlassIcon } from "@/components/GlassIcon";
import {
  CalendarCheckIcon,
  ChatIcon,
  ClipboardIcon,
  LifeBuoyIcon,
  MapPinIcon,
  PhoneIcon,
  SparkleIcon,
  UserSearchIcon,
  VideoIcon,
} from "@/components/chat/Icons";

// Monday-first week for the availability strip (weekday numbers: 0 = Sunday).
const WEEK = [1, 2, 3, 4, 5, 6, 0];

/** "Mon–Fri" for consecutive days, otherwise "Mon, Wed, Fri". */
function dayRange(days: number[]): string {
  if (days.length === 0) return "No hours set";
  const order = WEEK.filter((d) => days.includes(d));
  const idx = order.map((d) => WEEK.indexOf(d));
  const consecutive = idx.every((v, i) => i === 0 || v === idx[i - 1] + 1);
  const short = (d: number) => WEEKDAYS[d].slice(0, 3);
  if (consecutive && order.length > 2) return `${short(order[0])}–${short(order[order.length - 1])}`;
  return order.map(short).join(", ");
}

/** "Available today" or "Next: Monday", in Accra time (UTC). */
function nextAvailable(days: number[], today: number): { label: string; today: boolean } {
  if (days.length === 0) return { label: "No hours yet", today: false };
  if (days.includes(today)) return { label: "Available today", today: true };
  for (let i = 1; i <= 7; i++) {
    const d = (today + i) % 7;
    if (days.includes(d)) return { label: i === 1 ? "Next: tomorrow" : `Next: ${WEEKDAYS[d]}`, today: false };
  }
  return { label: "No hours yet", today: false };
}

export default async function CounsellorsPage() {
  const user = await requireUser();
  const counsellors = await prisma.user.findMany({
    where: { role: "COUNSELLOR", isActive: true },
    include: { counsellorProfile: true, availability: { orderBy: { weekday: "asc" } } },
    orderBy: { fullName: "asc" },
  });
  const isStudent = user.role === "STUDENT";
  const today = new Date().getUTCDay(); // Africa/Accra is UTC+0

  return (
    <div className="stack">
      <PageHero
        eyebrow="ATU Counselling Unit"
        icon={<UserSearchIcon size={15} />}
        title="Find a counsellor"
        text="Every counsellor here works with the ATU Counselling Unit. Book a session, or send a message first if you'd like to ask something."
        art="talking"
      />

      {counsellors.length === 0 ? (
        <section className="card">
          <EmptyState art="calm" title="No counsellors available yet" text="Please check back soon, or visit the Counselling Unit in person." />
        </section>
      ) : (
        <div className="cn-layout">
          <div className="cn-main">
            <div className="cn-list-head">
              <h2>{counsellors.length} counsellor{counsellors.length === 1 ? "" : "s"} available</h2>
              <span>All sessions are free and confidential</span>
            </div>

            <div className="cn-grid">
              {counsellors.map((c) => {
                const p = c.counsellorProfile;
                const days = c.availability.map((a) => a.weekday);
                const hours = c.availability[0] ? `${c.availability[0].startTime}–${c.availability[0].endTime}` : "";
                const next = nextAvailable(days, today);
                const tags = (p?.specialization || "").split(",").map((t) => t.trim()).filter(Boolean);
                const modes = [
                  p?.offersInPerson !== false && { icon: <MapPinIcon size={14} />, label: "In person" },
                  p?.offersVideo !== false && { icon: <VideoIcon size={14} />, label: "Video" },
                  p?.offersPhone !== false && { icon: <PhoneIcon size={14} />, label: "Phone" },
                ].filter(Boolean) as { icon: React.ReactNode; label: string }[];

                return (
                  <article key={c.id} className="cn-card">
                    <header className="cn-head">
                      <div className="cn-avatar">
                        <Avatar name={c.fullName} seed={c.id} />
                        <span className={`cn-dot${next.today ? " on" : ""}`} aria-hidden />
                      </div>
                      <div className="cn-id">
                        <h3>{c.fullName}</h3>
                        <span className={`cn-status${next.today ? " on" : ""}`}>{next.label}</span>
                      </div>
                    </header>

                    {tags.length > 0 && (
                      <div className="cn-tags">
                        {tags.map((t) => <span key={t}>{t}</span>)}
                      </div>
                    )}

                    {p?.bio && <p className="cn-bio">{p.bio}</p>}

                    <dl className="cn-facts">
                      <div>
                        <dt>Experience</dt>
                        <dd>{p && p.yearsExperience > 0 ? `${p.yearsExperience} years` : "—"}</dd>
                      </div>
                      <div>
                        <dt>Location</dt>
                        <dd>{p?.officeLocation ? p.officeLocation.replace(/^Counselling Unit,\s*/i, "") : "—"}</dd>
                      </div>
                      <div>
                        <dt>Hours</dt>
                        <dd>{hours || "—"}</dd>
                      </div>
                    </dl>

                    <div className="cn-week" aria-label={`Works ${dayRange(days)}`}>
                      {WEEK.map((d) => (
                        <span key={d} className={`${days.includes(d) ? "on" : ""}${d === today ? " today" : ""}`} title={WEEKDAYS[d]}>
                          {WEEKDAYS[d][0]}
                        </span>
                      ))}
                    </div>

                    <div className="cn-modes">
                      {modes.map((m) => <span key={m.label}>{m.icon}{m.label}</span>)}
                    </div>

                    {isStudent && (
                      <footer className="cn-actions">
                        <Link href={`/book/${c.id}`} className="btn"><CalendarCheckIcon size={17} /> Book a session</Link>
                        <form action={startConversation}>
                          <input type="hidden" name="counsellorId" value={c.id} />
                          <button type="submit" className="btn btn-outline cn-msg" aria-label={`Message ${c.fullName}`} title="Send a message">
                            <ChatIcon size={18} />
                          </button>
                        </form>
                      </footer>
                    )}
                  </article>
                );
              })}
            </div>
          </div>

          <aside className="cn-side">
            {isStudent && (
              <section className="cn-panel cn-panel-forest">
                <span className="cn-panel-icon"><GlassIcon name="sparkle" size={24} tone="light" /></span>
                <h3>Not sure who to choose?</h3>
                <p>Any counsellor here can help you get started, and you can change counsellor later.</p>
                <div className="cn-panel-actions">
                  <Link href="/screening" className="btn btn-light btn-small"><ClipboardIcon size={15} /> Take a self-check</Link>
                  <Link href="/chat" className="btn btn-ghost-light btn-small"><SparkleIcon size={15} /> Ask Ama</Link>
                </div>
              </section>
            )}

            <section className="cn-panel">
              <span className="cn-eyebrow">How booking works</span>
              <ol className="cn-steps">
                <li><b>1</b><div><strong>Pick a counsellor</strong><span>Anyone on this page is free to see you.</span></div></li>
                <li><b>2</b><div><strong>Choose a time</strong><span>One-hour slots over the next two weeks.</span></div></li>
                <li><b>3</b><div><strong>Meet your way</strong><span>In person, by video or by phone.</span></div></li>
              </ol>
            </section>

            <section className="cn-panel cn-panel-soft">
              <span className="cn-urgent-icon"><LifeBuoyIcon size={18} /></span>
              <div>
                <strong>Need help right now?</strong>
                <p>{CRISIS_MESSAGE}</p>
              </div>
            </section>
          </aside>
        </div>
      )}
    </div>
  );
}
