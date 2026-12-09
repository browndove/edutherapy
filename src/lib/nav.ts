import type { GlassName } from "@/components/GlassIcon";

// Original layered "glass" icons. Dark tone at rest, light tone on the active (dark) button.
export type NavItem = { href: string; label: string; short: string; icon: GlassName; more?: boolean };
// Items marked "more" are hidden from the phone bottom bar (reachable from the home screen instead).

export const NAV: Record<string, NavItem[]> = {
  STUDENT: [
    { href: "/dashboard", label: "Home", short: "Home", icon: "home" },
    { href: "/counsellors", label: "Find a counsellor", short: "Counsellors", icon: "find" },
    { href: "/appointments", label: "My appointments", short: "Sessions", icon: "calendar" },
    { href: "/messages", label: "Messages", short: "Messages", icon: "messages" },
    { href: "/chat", label: "Ask Ama (AI)", short: "Ama", icon: "sparkle" },
    { href: "/community", label: "Community", short: "Community", icon: "community", more: true },
    { href: "/resources", label: "Resources", short: "Resources", icon: "book", more: true },
    { href: "/favourites", label: "Saved", short: "Saved", icon: "bookmark", more: true },
    { href: "/screening", label: "Self-check", short: "Self-check", icon: "clipboard", more: true },
    { href: "/reminders", label: "Reminders", short: "Reminders", icon: "bell", more: true },
    { href: "/leaderboard", label: "Leaderboard", short: "Leaderboard", icon: "trophy", more: true },
  ],
  COUNSELLOR: [
    { href: "/dashboard", label: "Home", short: "Home", icon: "home" },
    { href: "/appointments", label: "Appointments", short: "Sessions", icon: "calendar" },
    { href: "/messages", label: "Messages", short: "Messages", icon: "messages" },
    { href: "/availability", label: "Hours & profile", short: "Hours", icon: "clock" },
    { href: "/community", label: "Community", short: "Community", icon: "community" },
    { href: "/reminders", label: "Reminders", short: "Reminders", icon: "bell", more: true },
    { href: "/resources", label: "Resources", short: "Resources", icon: "book", more: true },
  ],
  ADMIN: [
    { href: "/dashboard", label: "Overview", short: "Home", icon: "home" },
    { href: "/admin/users", label: "Users & counsellors", short: "Users", icon: "users" },
    { href: "/admin/appointments", label: "All appointments", short: "Sessions", icon: "calendar" },
    { href: "/admin/resources", label: "Manage resources", short: "Resources", icon: "files", more: true },
    { href: "/admin/moderation", label: "Moderation", short: "Moderation", icon: "shield" },
    { href: "/admin/logs", label: "Activity log", short: "Log", icon: "notebook", more: true },
    { href: "/community", label: "Community", short: "Community", icon: "community" },
  ],
};

