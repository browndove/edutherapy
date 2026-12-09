"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { logout, switchAccount } from "@/actions/auth";
import { Avatar } from "@/components/chat/Avatar";
import { BellIcon, ChevronDownIcon, ClockIcon, HelpIcon, LogOutIcon, MoonIcon, SwitchIcon, UserIcon, VolumeIcon } from "@/components/chat/Icons";
import { enableDesktopAlerts, prefs } from "@/lib/notify";

const DND_KEY = "et-dnd";

/** Account menu in the top bar: profile, switch account, do-not-disturb, help and sign out. */
export function UserMenu({ name, roleLabel, role, userId, photoV }: { name: string; roleLabel: string; role: string; userId: string; photoV: number | null }) {
  const [open, setOpen] = useState(false);
  const [dnd, setDnd] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const [sound, setSound] = useState(true);
  const [desktop, setDesktop] = useState(false);
  const [desktopHint, setDesktopHint] = useState("");

  // Per-device preferences. Do not disturb mutes both sounds and notifications.
  useEffect(() => {
    try { setDnd(localStorage.getItem(DND_KEY) === "1"); } catch {}
    setSound(prefs.sound());
    setDesktop(prefs.desktop());
  }, []);
  function toggleSound() {
    prefs.setSound(!sound);
    setSound(!sound);
  }
  async function toggleDesktop() {
    if (desktop) {
      prefs.setDesktop(false);
      setDesktop(false);
      setDesktopHint("");
      return;
    }
    const result = await enableDesktopAlerts();
    setDesktop(result === "granted");
    setDesktopHint(
      result === "denied"
        ? "Blocked by your browser. Allow notifications for this site in the address bar, then try again."
        : result === "unsupported"
          ? "This browser doesn't support notifications."
          : "",
    );
  }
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
          <Avatar name={name} seed={userId} size="sm" photo={photoV !== null} v={photoV} />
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
          {(role === "STUDENT" || role === "COUNSELLOR") && (
            <>
              <button type="button" role="menuitemcheckbox" aria-checked={sound} className="um-item" onClick={toggleSound}>
                <VolumeIcon size={18} /> Message sounds
                <span className={`um-switch${sound ? " on" : ""}`} aria-hidden><span /></span>
              </button>
              <button type="button" role="menuitemcheckbox" aria-checked={desktop} className="um-item" onClick={() => void toggleDesktop()}>
                <BellIcon size={18} /> Desktop notifications
                <span className={`um-switch${desktop ? " on" : ""}`} aria-hidden><span /></span>
              </button>
              {desktopHint && <p className="um-hint" role="status">{desktopHint}</p>}
            </>
          )}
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
