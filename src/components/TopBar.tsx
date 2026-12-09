import Link from "next/link";
import { Logo } from "@/components/Logo";
import { GlobalSearch } from "@/components/GlobalSearch";
import { UserMenu } from "@/components/UserMenu";
import { BellIcon } from "@/components/chat/Icons";

const ROLE_LABEL: Record<string, string> = {
  STUDENT: "Student",
  COUNSELLOR: "Counsellor",
  ADMIN: "Administrator",
};

/**
 * Full-width white header: logo on the left, search in the middle, alerts and account on the right.
 * The bell shows real counts: unread messages (students, counsellors) or open reports (admins).
 */
export function TopBar({ name, role, userId, alerts, photoV }: { name: string; role: string; userId: string; alerts: number; photoV: number | null }) {
  const alertHref = role === "ADMIN" ? "/admin/moderation" : "/messages";
  const alertLabel = role === "ADMIN"
    ? `${alerts} open report${alerts === 1 ? "" : "s"}`
    : `${alerts} unread message${alerts === 1 ? "" : "s"}`;
  return (
    <header className="topbar">
      <Link href="/dashboard" className="topbar-logo" aria-label="EduTherapy home"><Logo size={30} /></Link>
      <div className="topbar-search"><GlobalSearch role={role} /></div>
      <div className="topbar-right">
        <UserMenu name={name} roleLabel={ROLE_LABEL[role]} role={role} userId={userId} photoV={photoV} />
        <Link href={alertHref} className="topbar-bell" aria-label={alertLabel} title={alertLabel}>
          <BellIcon size={19} />
          {alerts > 0 && <span className="topbar-badge">{alerts > 9 ? "9+" : alerts}</span>}
        </Link>
      </div>
    </header>
  );
}
