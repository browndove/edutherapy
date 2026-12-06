"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Avatar } from "./Avatar";
import { ComposeIcon, PlusIcon, SearchIcon } from "./Icons";

export type ChatListItem = {
  id: string;
  href: string;
  name: string;
  preview: string;
  time: string;
  unread: number;
  avatarSeed: string;
  avatarLabel?: string;
  /** Optional section heading, e.g. "Today" or "Older" (used by the Ama list). */
  group?: string;
  /** Small label after the name, e.g. "Student" for chats with other students. */
  tag?: string;
};

/**
 * Two-pane chat layout: conversation list on the left, open conversation on the right.
 * On small screens only one pane shows at a time.
 */
export function ChatShell({
  title,
  basePath,
  items,
  newHref,
  newLabel,
  emptyText,
  aiList = false,
  listTop,
  children,
}: {
  title: string;
  basePath: string;
  items: ChatListItem[];
  newHref?: string;
  newLabel?: string;
  emptyText: string;
  aiList?: boolean;
  /** Shown above the list, e.g. a "Chat requests" link. */
  listTop?: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "unread" | "counsellors" | "students">("all");

  // The open chat is the item whose link matches the address (works for /messages/x and /messages/peer/x).
  const activeId = items.find((i) => pathname === i.href || pathname.startsWith(`${i.href}/`))?.id ?? null;
  const onChatPage = pathname.startsWith(`${basePath}/`);
  const hasStudentChats = items.some((i) => i.tag === "Student");

  // Phones: an open chat fills the screen (like WhatsApp) and follows the visible area while the
  // keyboard is open, so the page underneath never scrolls or jumps.
  useEffect(() => {
    const root = document.documentElement;
    if (!onChatPage) {
      root.classList.remove("chat-open", "kb-open");
      return;
    }
    root.classList.add("chat-open");
    const vv = window.visualViewport;
    const update = () => {
      const h = vv ? vv.height : window.innerHeight;
      root.style.setProperty("--vv-h", `${h}px`);
      root.style.setProperty("--vv-top", `${vv ? vv.offsetTop : 0}px`);
      root.classList.toggle("kb-open", h < window.innerHeight * 0.8);
      // If you were reading the newest messages, keep them in view as the space changes.
      const sc = document.getElementById("chat-scroll");
      if (sc && sc.scrollHeight - sc.scrollTop - sc.clientHeight < 200) sc.scrollTop = sc.scrollHeight;
    };
    update();
    vv?.addEventListener("resize", update);
    vv?.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    return () => {
      vv?.removeEventListener("resize", update);
      vv?.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      root.classList.remove("chat-open", "kb-open");
    };
  }, [onChatPage]);
  const unreadTotal = items.filter((i) => i.unread > 0).length;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(
      (i) =>
        (filter === "all" ||
          (filter === "unread" && i.unread > 0) ||
          (filter === "students" && i.tag === "Student") ||
          (filter === "counsellors" && i.tag !== "Student")) &&
        (!q || i.name.toLowerCase().includes(q) || i.preview.toLowerCase().includes(q)),
    );
  }, [items, query, filter]);

  return (
    // On phones only one pane fits. Ama always opens the conversation pane; Messages shows the list until one is picked.
    <div className={`chat-app${onChatPage || aiList ? " has-active" : ""}`}>
      <section className="chat-list" aria-label={title}>
        <div className="chat-list-head">
          <h2>{title}</h2>
          {newHref && (
            <Link href={newHref} className={aiList ? "icon-btn icon-btn-plain" : "icon-btn"} title={newLabel} aria-label={newLabel}>
              {aiList ? <PlusIcon size={20} /> : <ComposeIcon />}
            </Link>
          )}
        </div>

        <div className="chat-search">
          <SearchIcon />
          <input
            type="text"
            placeholder={aiList ? "Search your chats" : "Search conversations"}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search"
          />
        </div>

        {!aiList && (
          <div className="chat-filters" role="tablist">
            <button
              type="button"
              className={`chat-filter${filter === "all" ? " active" : ""}`}
              onClick={() => setFilter("all")}
            >
              All <span className="count">{items.length}</span>
            </button>
            <button
              type="button"
              className={`chat-filter${filter === "unread" ? " active" : ""}`}
              onClick={() => setFilter("unread")}
            >
              Unread {unreadTotal > 0 && <span className="count">{unreadTotal}</span>}
            </button>
            {hasStudentChats && (
              <>
                <button
                  type="button"
                  className={`chat-filter${filter === "counsellors" ? " active" : ""}`}
                  onClick={() => setFilter("counsellors")}
                >
                  Counsellors
                </button>
                <button
                  type="button"
                  className={`chat-filter${filter === "students" ? " active" : ""}`}
                  onClick={() => setFilter("students")}
                >
                  Students
                </button>
              </>
            )}
          </div>
        )}

        {listTop}
        <div className="chat-items">
          {visible.length === 0 && <p className="chat-list-empty">{query ? "No matches." : emptyText}</p>}
          {visible.map((item, index) => (
            <div key={item.id}>
              {item.group && item.group !== visible[index - 1]?.group && (
                <p className="chat-group">{item.group}</p>
              )}
            <Link
              href={item.href}
              className={`chat-item${aiList ? " chat-item-ai" : ""}${item.id === activeId ? " active" : ""}${item.unread ? " unread" : ""}`}
            >
              {!aiList && <Avatar name={item.name} seed={item.avatarSeed} label={item.avatarLabel} />}
              <span className="chat-item-main">
                <span className="chat-item-top">
                  <span className="chat-item-name">
                    {item.name}
                    {item.tag && <span className="chat-tag">{item.tag}</span>}
                  </span>
                  <span className={`chat-item-time${item.unread ? " unread" : ""}`}>{item.time}</span>
                </span>
                <span className="chat-item-bottom">
                  <span className="chat-item-preview">{item.preview}</span>
                  {item.unread > 0 && <span className="count">{item.unread}</span>}
                </span>
              </span>
            </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="chat-main">{children}</section>
    </div>
  );
}
