"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import type { Pace, ScrollWalk } from "@/engine/scroll-walk";
import type { WalkStore } from "@/engine/walk-store";

/**
 * Attaches the scroll walk to its track and hands the stage its controls. GSAP loads only here, so
 * visitors who get the static sections never download it; until it has, the controls do nothing.
 */
export function useScrollWalk(store: WalkStore, trackRef: RefObject<HTMLDivElement | null>, onReady?: (walk: ScrollWalk) => void) {
  const walkRef = useRef<ScrollWalk>(undefined);
  const onReadyRef = useRef(onReady);

  useEffect(() => {
    const track = trackRef.current;
    let isGone = false;
    import("@/engine/scroll-walk").then(({ attachScrollWalk }) => {
      if (isGone || !track) return;
      walkRef.current = attachScrollWalk({ track, store });
      // A signal for tests and styling: scroll, keys and dots work from here on.
      track.dataset.walk = "ready";
      onReadyRef.current?.(walkRef.current);
    });
    return () => {
      isGone = true;
      walkRef.current?.destroy();
      walkRef.current = undefined;
      if (track) delete track.dataset.walk;
    };
  }, [store, trackRef]);

  return useMemo(
    () => ({
      isReady: () => walkRef.current !== undefined,
      walkTo: (stop: number, pace: Pace) => walkRef.current?.walkTo(stop, pace),
      isOnStage: () => walkRef.current?.isOnStage() ?? false,
    }),
    [],
  );
}
