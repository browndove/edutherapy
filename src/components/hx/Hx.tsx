// Helix-style building blocks (modelled on test.web.helixhealth.app), in EduTherapy's colours.
// Section cards with a tinted icon header, count pill and "View all"; list rows with a tinted
// rounded-square icon, unread dot and a small action; a scrolling row of tool tiles.
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { ChevronRightIcon } from "@/components/chat/Icons";
import { ToolScroller } from "./ToolScroller";

/** Named tints (background 14% of the colour, icon in the colour). */
export const TINT = {
  forest: "#2f5a4e",
  green: "#15a35f",
  sky: "#227fc9",
  navy: "#0a4676",
  lilac: "#8f6fd0",
  amber: "#c98500",
  red: "#e0433f",
  blush: "#d0605a",
  sand: "#a8743a",
  teal: "#1f9a94",
} as const;
export type Tint = keyof typeof TINT;

const tintStyle = (t: Tint): CSSProperties => ({ ["--tint" as string]: TINT[t] });

export function HxIcon({ tint = "forest", size = "md", children }: { tint?: Tint; size?: "sm" | "md" | "lg"; children: ReactNode }) {
  return (
    <span className={`hx-icon hx-icon-${size}`} style={tintStyle(tint)} aria-hidden>
      {children}
    </span>
  );
}

export function HxCard({
  icon,
  tint = "forest",
  title,
  count,
  href,
  linkLabel = "View all",
  action,
  className = "",
  children,
}: {
  icon: ReactNode;
  tint?: Tint;
  title: string;
  count?: string | null;
  href?: string;
  linkLabel?: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={`hx-card ${className}`}>
      <header className="hx-card-head">
        <HxIcon tint={tint}>{icon}</HxIcon>
        <h2>{title}</h2>
        {count && <span className="hx-pill">{count}</span>}
        <span className="hx-card-actions">
          {action}
          {href && (
            <Link href={href} className="hx-link">
              {linkLabel}
            </Link>
          )}
        </span>
      </header>
      <div className="hx-card-body">{children}</div>
    </section>
  );
}

export function HxRow({
  icon,
  tint = "forest",
  title,
  meta,
  sub,
  href,
  unread,
  action,
}: {
  icon: ReactNode;
  tint?: Tint;
  title: ReactNode;
  meta?: ReactNode;
  sub?: ReactNode;
  href?: string;
  unread?: boolean;
  action?: ReactNode;
}) {
  const body = (
    <>
      <HxIcon tint={tint}>{icon}</HxIcon>
      <span className="hx-row-text">
        <strong>{title}</strong>
        {meta && <span className="hx-row-meta">{meta}</span>}
        {sub && <span className="hx-row-sub">{sub}</span>}
      </span>
      {unread && <span className="hx-dot" aria-label="New" />}
    </>
  );
  return (
    <div className="hx-row">
      {href ? (
        <Link href={href} className="hx-row-main">
          {body}
        </Link>
      ) : (
        <div className="hx-row-main">{body}</div>
      )}
      {action && <div className="hx-row-action">{action}</div>}
    </div>
  );
}

export function HxEmpty({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <div className="hx-empty">
      <span className="hx-empty-icon">{icon}</span>
      <strong>{title}</strong>
      <span>{text}</span>
    </div>
  );
}

export type Tool = { href: string; title: string; text: string; icon: ReactNode; tint: Tint; badge?: number };

export function HxTools({ title, tools }: { title: string; tools: Tool[] }) {
  return (
    <section className="hx-card hx-tools">
      <header className="hx-card-head">
        <h2>{title}</h2>
        <span className="hx-count">{tools.length}</span>
      </header>
      <ToolScroller>
        {tools.map((t) => (
          <Link key={t.href} href={t.href} className="hx-tool" style={tintStyle(t.tint)}>
            <span className="hx-icon hx-icon-lg">{t.icon}</span>
            {t.badge ? <span className="hx-tool-badge">{t.badge > 99 ? "99+" : t.badge}</span> : null}
            <span className="hx-tool-text">
              <strong>{t.title}</strong>
              <span>{t.text}</span>
            </span>
          </Link>
        ))}
      </ToolScroller>
    </section>
  );
}

export const More = ({ size = 16 }: { size?: number }) => <ChevronRightIcon size={size} />;
