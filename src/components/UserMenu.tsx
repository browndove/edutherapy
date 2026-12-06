"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { logout, switchAccount } from "@/actions/auth";
import { Avatar } from "@/components/chat/Avatar";
import { ChevronDownIcon, ClockIcon, HelpIcon, LogOutIcon, MoonIcon, SwitchIcon, UserIcon } from "@/components/chat/Icons";

const DND_KEY = "et-dnd";

/** Account menu in the top bar: profile, switch account, do-not-disturb, help and sign out. */
export function UserMenu({ name, roleLabel, role, userId }: { name: string; roleLabel: string; role: string; userId: string }) {
  const [open, setOpen] = useState(false);
  const [dnd, setDnd] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Do not disturb is a per-device preference for now (no notifications are sent yet).
  useEffect(() => {
    try { setDnd(localStorage.getItem(DND_KEY) === "1"); } catch {}
  }, []);
  function toggleDnd() {
    setDnd((v) => {
      try { localStorage.setItem(DND_KEY, v ? "0" : "1"); } catch {}
      return !v;
    });
  }

  // Close on outside click or Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div className={`um${open ? " is-open" : ""}`} ref={ref}>
      <button type="button" className="um-trigger" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="um-avatar">
          <Avatar name={name} seed={userId} size="sm" />
          {dnd && <span className="um-dnd-badge" title="Do not disturb is on"><MoonIcon size={9} /></span>}
        </span>
        <span className="um-name">{name}</span>
        <ChevronDownIcon size={16} />
      </button>

      {open && (
        <div className="um-pop" role="menu">
          <div className="um-head">
            <strong>{name}</strong>
            <span>{roleLabel}</span>
          </div>
          <div className="um-sep" />
          <Link href="/account" role="menuitem" className="um-item" onClick={close}><UserIcon size={18} /> Profile &amp; settings</Link>
          {role === "COUNSELLOR" && (
            <Link href="/availability" role="menuitem" className="um-item" onClick={close}><ClockIcon size={18} /> Hours &amp; availability</Link>
          )}
          <form action={switchAccount} className="um-form">
            <button type="submit" role="menuitem" className="um-item"><SwitchIcon size={18} /> Switch account</button>
          </form>
          <button type="button" role="menuitemcheckbox" aria-checked={dnd} className="um-item" onClick={toggleDnd}>
            <MoonIcon size={18} /> Do not disturb
            <span className={`um-switch${dnd ? " on" : ""}`} aria-hidden><span /></span>
          </button>
          <Link href="/resources" role="menuitem" className="um-item" onClick={close}><HelpIcon size={18} /> Help &amp; support</Link>
          <div className="um-sep" />
          <form action={logout} className="um-form">
            <button type="submit" role="menuitem" className="um-item um-danger"><LogOutIcon size={18} /> Sign out</button>
          </form>
        </div>
      )}
    </div>
  );
}
