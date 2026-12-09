"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronRightIcon } from "@/components/chat/Icons";

/** Horizontal, snap-scrolling row with a round "next" button when there's more to the right. */
export function ToolScroller({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);
  const [back, setBack] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      setMore(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
      setBack(el.scrollLeft > 4);
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const step = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <div className="hx-scroller">
      <div ref={ref} className="hx-scroller-track">
        {children}
      </div>
      {back && (
        <button type="button" className="hx-scroll-btn hx-scroll-back" onClick={() => step(-1)} aria-label="Scroll back">
          <ChevronRightIcon size={18} />
        </button>
      )}
      {more && (
        <button type="button" className="hx-scroll-btn" onClick={() => step(1)} aria-label="Show more tools">
          <ChevronRightIcon size={18} />
        </button>
      )}
    </div>
  );
}
