"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** The rounded content panel. Chat screens fill it edge to edge. */
export function MainArea({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isChat = /^\/(messages|chat)(\/|$)/.test(pathname);
  return <main id="main" tabIndex={-1} className={`panel${isChat ? " panel-chat" : ""}`}>{children}</main>;
}
