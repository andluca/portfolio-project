"use client";

import type { CSSProperties, MouseEvent, ReactNode } from "react";
import { SCROLL_WALK_QUERY } from "../home/useWalkMode";
import { opensElsewhere } from "../opens-elsewhere";
import { useWayBack } from "./WayBack";

/**
 * The page's button back to the walk, at the same stop (spec §3.6): a real link to `/#stop`. Where
 * the walk is the scroll walk it leaves through WayBack's transition; elsewhere it's a plain link.
 */
export function BackToWalk({ href, label, className, style, children }: { href: string; label?: string; className?: string; style?: CSSProperties; children: ReactNode }) {
  const leave = useWayBack();
  function back(event: MouseEvent<HTMLAnchorElement>) {
    // On the neighborhood's map, a click on the ground is a place to walk to.
    event.stopPropagation();
    if (opensElsewhere(event) || !window.matchMedia(SCROLL_WALK_QUERY).matches) return;
    event.preventDefault();
    leave();
  }
  return (
    <a href={href} aria-label={label} onClick={back} className={className} style={style}>
      {children}
    </a>
  );
}
