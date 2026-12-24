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

/** Hidden while any part is: the tab in the background, or the canvas scrolled out of view. */
export function eitherHidden(...parts: Visibility[]): Visibility {
  return {
    isHidden: () => parts.some((part) => part.isHidden()),
    subscribe(listener) {
      const unsubscribes = parts.map((part) => part.subscribe(listener));
      return () => unsubscribes.forEach((unsubscribe) => unsubscribe());
    },
  };
}

/** The part of window that watches elements scroll in and out of view. */
export type ObserverWindow = { IntersectionObserver: typeof IntersectionObserver };

/**
 * Whether an element is on screen, as an IntersectionObserver sees it. Counts as visible until the
 * observer says otherwise, and tells its listener only when that changes.
 */
export function onScreenVisibility(element: Element, win: ObserverWindow): Visibility {
  let isOnScreen = true;
  return {
    isHidden: () => !isOnScreen,
    subscribe(listener) {
      const observer = new win.IntersectionObserver((entries) => {
        const latest = entries.at(-1);
        if (!latest || latest.isIntersecting === isOnScreen) return;
        isOnScreen = latest.isIntersecting;
        listener();
      });
      observer.observe(element);
      return () => observer.disconnect();
    },
  };
}

/** How far off screen a canvas wakes up, in viewport heights: it has painted before it arrives. */
const NEAR_MARGIN = "100% 0px";

/**
 * Runs `start` while the element is on or near the screen, and the stop it returns once the element
 * goes far: a canvas far down a long page costs nothing until it nears. The returned function
 * stops everything.
 */
export function whileNear(element: Element, win: ObserverWindow, start: () => () => void): () => void {
  let stop: (() => void) | undefined;
  const observer = new win.IntersectionObserver(
    (entries) => {
      const isNear = entries.at(-1)?.isIntersecting;
      if (isNear && !stop) stop = start();
      else if (isNear === false && stop) {
        stop();
        stop = undefined;
      }
    },
    { rootMargin: NEAR_MARGIN },
  );
  observer.observe(element);
  return () => {
    observer.disconnect();
    stop?.();
    stop = undefined;
  };
}
