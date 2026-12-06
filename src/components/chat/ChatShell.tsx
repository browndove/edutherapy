"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";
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
  children,
}: {
  title: string;
  basePath: string;
  items: ChatListItem[];
  newHref?: string;
  newLabel?: string;
  emptyText: string;
  aiList?: boolean;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const activeId = pathname.startsWith(`${basePath}/`) ? pathname.slice(basePath.length + 1).split("/")[0] : null;
  const unreadTotal = items.filter((i) => i.unread > 0).length;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(
      (i) =>
        (filter === "all" || i.unread > 0) &&
        (!q || i.name.toLowerCase().includes(q) || i.preview.toLowerCase().includes(q)),
    );
  }, [items, query, filter]);

  return (
    // On phones only one pane fits. Ama always opens the conversation pane; Messages shows the list until one is picked.
    <div className={`chat-app${activeId || aiList ? " has-active" : ""}`}>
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
          </div>
        )}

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
                  <span className="chat-item-name">{item.name}</span>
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
