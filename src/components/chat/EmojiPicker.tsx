"use client";

import { useEffect, useRef, useState } from "react";
import { SmileIcon } from "./Icons";

// Curated set (native emoji, drawn by the device's own emoji font).
const CATEGORIES: { key: string; label: string; icon: string; emojis: string }[] = [
  {
    key: "smileys",
    label: "Smileys",
    icon: "😊",
    emojis:
      "😀 😃 😄 😁 😆 😅 😂 🤣 🥲 ☺️ 😊 😇 🙂 🙃 😉 😌 😍 🥰 😘 😗 😙 😚 😋 😛 😝 😜 🤪 🤨 🧐 🤓 😎 🥸 🤩 🥳 😏 😒 😞 😔 😟 😕 🙁 ☹️ 😣 😖 😫 😩 🥺 😢 😭 😤 😠 😡 🤯 😳 🥵 🥶 😱 😨 😰 😥 😓 🤗 🤔 🫣 🤭 🫢 🤫 🤥 😶 😐 😑 😬 🫠 🙄 😯 😦 😧 😮 😲 🥱 😴 🤤 😪 😵 🤐 🥴 🤢 🤮 🤧 😷 🤒 🤕",
  },
  {
    key: "people",
    label: "Gestures",
    icon: "👋",
    emojis:
      "👋 🤚 🖐️ ✋ 🖖 👌 🤌 🤏 ✌️ 🤞 🫰 🤟 🤘 🤙 👈 👉 👆 👇 ☝️ 👍 👎 ✊ 👊 🤛 🤜 👏 🙌 🫶 👐 🤲 🤝 🙏 💪 🫂 🙋 🙆 🙅 🤷 🤦 🙇 💁 🧑‍🎓 🧑‍💻 🧑‍🏫 🧑‍⚕️",
  },
  {
    key: "hearts",
    label: "Hearts",
    icon: "❤️",
    emojis: "❤️ 🧡 💛 💚 💙 💜 🤎 🖤 🤍 🩷 🩵 💕 💞 💓 💗 💖 💘 💝 💟 ❣️ 💔 ❤️‍🩹 ✨ 💫 ⭐ 🌟 🔥 💯",
  },
  {
    key: "nature",
    label: "Nature",
    icon: "🌿",
    emojis:
      "🌸 🌼 🌻 🌺 🌷 🌹 🥀 🌱 🌿 🍀 🍃 🍂 🌳 🌴 🌵 🌈 ☀️ 🌤️ ⛅ 🌧️ ⛈️ 🌙 🌕 ⭐ ❄️ 🌊 🐶 🐱 🐰 🦊 🐻 🐼 🐨 🦁 🐸 🐵 🐦 🦋 🐢 🐬",
  },
  {
    key: "food",
    label: "Food",
    icon: "🍲",
    emojis:
      "🍎 🍊 🍋 🍌 🍉 🍇 🍓 🍍 🥭 🥥 🥑 🌽 🌶️ 🍞 🍳 🍗 🍔 🍟 🍕 🌮 🍝 🍜 🍲 🍛 🍚 🍪 🍩 🎂 🍰 🍫 🍿 🥤 🧃 ☕ 🍵 🧋",
  },
  {
    key: "activities",
    label: "Activities",
    icon: "⚽",
    emojis: "⚽ 🏀 🏈 🏐 🎾 🏓 🏸 🥅 🏃 🚶 🧘 🏋️ 🚴 🏊 🎮 🎲 🧩 🎨 🎬 🎤 🎧 🎵 🎶 🎸 🥁 📚 📖 ✏️ 📝 🎓 🏆 🥇 🎉 🎊 🎁",
  },
  {
    key: "objects",
    label: "Objects",
    icon: "💡",
    emojis: "📱 💻 ⌨️ 🖥️ 🎒 📅 📆 ⏰ ⌛ 💡 🔔 📌 📎 ✂️ 🔒 🔑 🩺 💊 🩹 🧸 🛏️ 🏠 🏫 🚌 🚗 ✈️ 💌 📩 💬 💭 🗓️",
  },
  {
    key: "symbols",
    label: "Symbols",
    icon: "✅",
    emojis: "✅ ☑️ ✔️ ❌ ❎ ➕ ➖ ❓ ❗ ‼️ ⁉️ 💤 🆗 🆒 🆕 🔝 🔜 ➡️ ⬅️ ⬆️ ⬇️ 🔁 ♻️ ⚠️ 🚫 💢 💥 💦 🎯 🔴 🟢 🔵",
  },
];

const RECENT_KEY = "et-emoji-recent";
const RECENT_MAX = 24;

function readRecent(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, RECENT_MAX) : [];
  } catch {
    return [];
  }
}

/** Emoji button + panel. Calls onPick with the chosen emoji; the parent inserts it into the text. */
export function EmojiPicker({ onPick }: { onPick: (emoji: string) => void }) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("recent");
  const [recent, setRecent] = useState<string[]>([]);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const r = readRecent();
    setRecent(r);
    if (!r.length) setTab("smileys");
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  function pick(emoji: string) {
    onPick(emoji);
    const next = [emoji, ...recent.filter((e) => e !== emoji)].slice(0, RECENT_MAX);
    setRecent(next);
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(next)); } catch {}
  }

  const list = tab === "recent" ? recent : CATEGORIES.find((c) => c.key === tab)?.emojis.split(" ") ?? [];
  const label = tab === "recent" ? "Recently used" : CATEGORIES.find((c) => c.key === tab)?.label;

  return (
    <div className="emoji" ref={ref}>
      <button
        type="button"
        className={`emoji-toggle${open ? " on" : ""}`}
        aria-label="Emoji"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <SmileIcon size={22} />
      </button>
      {open && (
        <div className="emoji-pop" role="dialog" aria-label="Choose an emoji">
          <div className="emoji-tabs" role="tablist">
            {recent.length > 0 && (
              <button type="button" role="tab" aria-selected={tab === "recent"} className={tab === "recent" ? "on" : ""} onClick={() => setTab("recent")} title="Recently used">
                🕘
              </button>
            )}
            {CATEGORIES.map((c) => (
              <button type="button" role="tab" key={c.key} aria-selected={tab === c.key} className={tab === c.key ? "on" : ""} onClick={() => setTab(c.key)} title={c.label}>
                {c.icon}
              </button>
            ))}
          </div>
          <p className="emoji-label">{label}</p>
          <div className="emoji-grid">
            {list.map((e) => (
              <button type="button" key={e} onClick={() => pick(e)} aria-label={e}>
                {e}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
