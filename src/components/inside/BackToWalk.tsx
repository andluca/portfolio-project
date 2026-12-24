"use client";

import type { MouseEvent, ReactNode } from "react";
import { SCROLL_WALK_QUERY } from "../home/useWalkMode";
import { opensElsewhere } from "../opens-elsewhere";
import { useWayBack } from "./WayBack";

/**
 * The page's button back to the walk, at the same stop (spec §3.6): a real link to `/#stop`. Where
 * the walk is the scroll walk it leaves through WayBack's transition; elsewhere it's a plain link.
 */
export function BackToWalk({ href, label, className, children }: { href: string; label: string; className?: string; children: ReactNode }) {
  const leave = useWayBack();
  function back(event: MouseEvent<HTMLAnchorElement>) {
    if (opensElsewhere(event) || !window.matchMedia(SCROLL_WALK_QUERY).matches) return;
    event.preventDefault();
    leave();
  }
  return (
    <a href={href} aria-label={label} onClick={back} className={className}>
      {children}
    </a>
  );
}
