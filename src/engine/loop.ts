/** requestAnimationFrame, behind an interface so tests can drive time. */
export type FrameClock = {
  requestFrame(callback: (time: number) => void): number;
  cancelFrame(id: number): void;
};

/** Whether the tab is hidden, and a way to hear when that changes. */
export type Visibility = {
  isHidden(): boolean;
  subscribe(listener: () => void): () => void;
};

export type Loop = { start(): void; stop(): void };

/**
 * Calls onFrame once per browser frame between start() and stop(), and not at all while the tab is
 * hidden. The next frame is requested before onFrame runs, so onFrame may call stop().
 */
export function createLoop({
  clock,
  visibility,
  onFrame,
}: {
  clock: FrameClock;
  visibility: Visibility;
  onFrame: (time: number) => void;
}): Loop {
  let frameId: number | null = null;
  let unsubscribe: (() => void) | null = null;

  function tick(time: number) {
    frameId = clock.requestFrame(tick);
    onFrame(time);
  }

  function resume() {
    if (frameId === null && !visibility.isHidden()) frameId = clock.requestFrame(tick);
  }

  function pause() {
    if (frameId === null) return;
    clock.cancelFrame(frameId);
    frameId = null;
  }

  function followVisibility() {
    if (visibility.isHidden()) pause();
    else resume();
  }

  return {
    start() {
      if (unsubscribe) return;
      unsubscribe = visibility.subscribe(followVisibility);
      resume();
    },
    stop() {
      unsubscribe?.();
      unsubscribe = null;
      pause();
    },
  };
}

export function browserClock(win: Pick<Window, "requestAnimationFrame" | "cancelAnimationFrame">): FrameClock {
  return {
    requestFrame: (callback) => win.requestAnimationFrame(callback),
    cancelFrame: (id) => win.cancelAnimationFrame(id),
  };
}

export function documentVisibility(
  doc: Pick<Document, "visibilityState" | "addEventListener" | "removeEventListener">,
): Visibility {
  return {
    isHidden: () => doc.visibilityState === "hidden",
    subscribe(listener) {
      doc.addEventListener("visibilitychange", listener);
      return () => doc.removeEventListener("visibilitychange", listener);
    },
  };
}
