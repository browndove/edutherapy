"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { NAV } from "@/lib/nav";
import { GlassIcon } from "@/components/GlassIcon";
import { BookIcon, SearchIcon } from "@/components/chat/Icons";

/**
 * "Search anything" in the top bar: jump to any page by name, or search the resource library.
 * Ctrl/Cmd + K focuses it from anywhere.
 */
export function GlobalSearch({ role }: { role: string }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [isMac, setIsMac] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  const pages = NAV[role] ?? [];
  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    const matches = pages.filter((p) => !t || p.label.toLowerCase().includes(t) || p.short.toLowerCase().includes(t));
    const list = matches.map((p) => ({ key: p.href, label: p.label, hint: "Go to page", href: p.href, icon: p.icon }));
    if (t) list.push({ key: "res", label: `Search resources for “${q.trim()}”`, hint: "Guides and articles", href: `/resources?q=${encodeURIComponent(q.trim())}`, icon: "book" as const });
    return list;
  }, [q, pages]);

  useEffect(() => {
    setIsMac(/Mac|iPhone|iPad/.test(navigator.platform));
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    const onDown = (e: MouseEvent) => { if (!boxRef.current?.contains(e.target as Node)) setOpen(false); };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => { window.removeEventListener("keydown", onKey); document.removeEventListener("mousedown", onDown); };
  }, []);

  useEffect(() => setActive(0), [q]);

  function go(href: string) {
    setOpen(false);
    setQ("");
    inputRef.current?.blur();
    router.push(href);
  }

  return (
    <div className={`gs${open ? " is-open" : ""}`} ref={boxRef}>
      <SearchIcon size={16} />
      <input
        ref={inputRef}
        type="text"
        value={q}
        placeholder="Search anything..."
        aria-label="Search pages and resources"
        aria-expanded={open}
        aria-controls="gs-results"
        role="combobox"
        onFocus={() => setOpen(true)}
        onChange={(e) => { setQ(e.target.value); setOpen(true); }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
          else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
          else if (e.key === "Enter" && results[active]) { e.preventDefault(); go(results[active].href); }
          else if (e.key === "Escape") { setOpen(false); inputRef.current?.blur(); }
        }}
      />
      <kbd className="gs-kbd">{isMac ? "⌘K" : "Ctrl K"}</kbd>
      {open && results.length > 0 && (
        <ul className="gs-pop" id="gs-results" role="listbox">
          {results.map((r, i) => (
            <li key={r.key} role="option" aria-selected={i === active}>
              <button type="button" className={i === active ? "on" : ""} onMouseEnter={() => setActive(i)} onClick={() => go(r.href)}>
                <span className="gs-ico">{r.key === "res" ? <BookIcon size={16} /> : <GlassIcon name={r.icon} size={18} />}</span>
                <span className="gs-label">{r.label}</span>
                <span className="gs-hint">{r.hint}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
