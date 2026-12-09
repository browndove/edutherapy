import type { ReactNode } from "react";
import Link from "next/link";
import { LockIcon } from "@/components/chat/Icons";
import { getCurrentUser } from "@/lib/auth";
import { Sidebar } from "@/components/Sidebar";
import { SiteHeader } from "@/components/SiteHeader";
import { TopBar } from "@/components/TopBar";
import { MainArea } from "@/components/MainArea";
import { prisma } from "@/lib/db";
import { unreadMessageCount } from "@/lib/api";
import { LiveUpdates } from "@/components/chat/LiveUpdates";
import { ReminderAlarm } from "@/components/ReminderAlarm";

/**
 * Logged-in users get the app frame: a floating navigation rail, a slim header and the page.
 * Public pages in this group (resources, self-check) fall back to the public header for guests.
 * Each private page also calls requireUser() itself.
 */
export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <>
        <a href="#main" className="skip-link">Skip to content</a>
        <SiteHeader />
        <main id="main" tabIndex={-1} className="public-main">{children}</main>
      </>
    );
  }
  // Real counts for the bell and the Messages badge, and when your photo last changed.
  const [alerts, photo] = await Promise.all([
    user.role === "ADMIN" ? prisma.report.count({ where: { resolved: false } }) : unreadMessageCount(),
    prisma.userPhoto.findUnique({ where: { userId: user.id }, select: { updatedAt: true } }),
  ]);

  return (
    <div className={`app theme-${user.role.toLowerCase()}`}>
      <a href="#main" className="skip-link">Skip to content</a>
      <TopBar name={user.fullName} role={user.role} userId={user.id} alerts={alerts} photoV={photo ? photo.updatedAt.getTime() : null} />
      <div className="app-body">
      <Sidebar role={user.role} badges={user.role === "ADMIN" ? { "/admin/moderation": alerts } : { "/messages": alerts }} />
      <div className="app-main">
        {user.mustChangePassword && (
          <p className="temp-pw-banner" role="status">
            <LockIcon size={16} />
            <span>You&apos;re signed in with a temporary password. Choose your own to keep your account private.</span>
            <Link href="/account" className="btn btn-small">Change password</Link>
          </p>
        )}
        <MainArea>{children}</MainArea>
        {(user.role === "STUDENT" || user.role === "COUNSELLOR") && (
          <>
            <LiveUpdates userId={user.id} />
            <ReminderAlarm />
          </>
        )}
      </div>
      </div>
    </div>
  );
}
