"use client";

import { useEffect } from "react";

const isControl = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || /^(A|BUTTON|INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

/**
 * ↑, E and Enter go inside the current stop (spec §3.6), while the walk is on screen. Enter only
 * off a control, which acts itself. A stop with nothing inside (Next) leaves them to the page.
 */
export function useGoInsideKeys(href: string | undefined, isPinned: () => boolean, onGoInside?: (href: string) => void) {
  useEffect(() => {
    if (!href || !onGoInside) return;
    function onKey(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || !isPinned()) return;
      const isWayIn = event.key === "ArrowUp" || event.key === "e" || event.key === "E" || (event.key === "Enter" && !isControl(event.target));
      if (!isWayIn) return;
      event.preventDefault();
      onGoInside!(href!);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
}
