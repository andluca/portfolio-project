"use client";

import { useSyncExternalStore } from "react";

/** The scroll-driven walk needs room and motion (spec §3.2, §3.5). */
export const SCROLL_WALK_QUERY = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";

/** `scroll`: one sticky stage driven by scroll. `static`: two plain sections (and the server render). */
export type WalkMode = "scroll" | "static";

const mediaQuery = () => window.matchMedia(SCROLL_WALK_QUERY);

function subscribe(onChange: () => void) {
  const query = mediaQuery();
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

const current = (): WalkMode => (mediaQuery().matches ? "scroll" : "static");

export function useWalkMode(): WalkMode {
  return useSyncExternalStore(subscribe, current, () => "static");
}
