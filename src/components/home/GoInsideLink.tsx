"use client";

import type { MouseEvent } from "react";
import { opensElsewhere } from "../opens-elsewhere";

/**
 * The way into a stop's building (spec §3.6): a real link, so it works without JS and opens in a
 * new tab like any link. On the walk, `onGo` plays the transition instead of loading the page at once.
 */
export function GoInsideLink({ href, label, onGo }: { href: string; label: string; onGo?: (href: string) => void }) {
  function go(event: MouseEvent<HTMLAnchorElement>) {
    if (!onGo || opensElsewhere(event)) return;
    event.preventDefault();
    onGo(href);
  }
  return (
    <a href={href} onClick={go} className="self-start bg-red-orange px-4 py-2 font-pixel text-xs text-ink max-lg:mt-2 max-lg:px-6 max-lg:py-3.5 max-lg:text-sm shadow-[0_4px_0_var(--color-red-orange-deep)]">
      <span aria-hidden="true">▶ </span>
      {label}
    </a>
  );
}
