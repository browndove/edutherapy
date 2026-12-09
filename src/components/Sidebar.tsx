"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { GlassIcon } from "@/components/GlassIcon";
import { NAV } from "@/lib/nav";

/**
 * Frosted navigation rail on the left (desktop). On phones it becomes a floating pill bar
 * at the bottom, where the active item expands to show its label.
 */
export function Sidebar({ role, badges = {} }: { role: string; badges?: Record<string, number> }) {
  const pathname = usePathname();
  const items = NAV[role] ?? [];
  const nav = useRef<HTMLElement>(null);

  // On phones the bar scrolls sideways: keep the current page's button in view.
  useEffect(() => {
    const el = nav.current?.querySelector<HTMLElement>(".rail-btn.active");
    if (el && nav.current && nav.current.scrollWidth > nav.current.clientWidth) {
      el.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
    }
  }, [pathname]);

  return (
    <aside className="rail">
      <nav ref={nav} className="rail-nav" aria-label="Main">
        {items.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rail-btn${active ? " active" : ""}${item.more ? " rail-more" : ""}`}
              data-label={item.label}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
            >
              <GlassIcon name={item.icon} size={22} tone={active ? "light" : "dark"} />
              {badges[item.href] > 0 && <span className="rail-badge">{badges[item.href] > 9 ? "9+" : badges[item.href]}</span>}
              <span className="rail-label">{item.short}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
