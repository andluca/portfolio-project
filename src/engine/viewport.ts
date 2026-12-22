import type { Viewport } from "@/domain/pixel-scale";

/** Where the canvas gets its size from, and a way to hear when that changes. */
export type ViewportSource = {
  read(): Viewport;
  subscribe(listener: () => void): () => void;
};

type ChangeEvents = {
  addEventListener(type: "change", listener: () => void): void;
  removeEventListener(type: "change", listener: () => void): void;
};

export type ViewportElement = { getBoundingClientRect(): { width: number; height: number } };

/** The parts of window the viewport uses. The real window fits. */
export type ViewportWindow = {
  devicePixelRatio: number;
  matchMedia(media: string): ChangeEvents;
  ResizeObserver: new (callback: () => void) => {
    observe(target: ViewportElement): void;
    disconnect(): void;
  };
};

/**
 * Calls onChange whenever devicePixelRatio changes, including when a window moves between screens
 * without resizing. A `(resolution)` query matches one ratio only, so each change re-arms it at the
 * new ratio.
 */
export function watchResolution(
  win: Pick<ViewportWindow, "devicePixelRatio" | "matchMedia">,
  onChange: () => void,
): () => void {
  const matchCurrentRatio = () => win.matchMedia(`(resolution: ${win.devicePixelRatio}dppx)`);
  let query = matchCurrentRatio();

  const handleChange = () => {
    query.removeEventListener("change", handleChange);
    query = matchCurrentRatio();
    query.addEventListener("change", handleChange);
    onChange();
  };

  query.addEventListener("change", handleChange);
  return () => query.removeEventListener("change", handleChange);
}

/**
 * The canvas container's CSS size and the window's devicePixelRatio. Measuring the container instead
 * of window.innerWidth keeps a classic scrollbar out of the width.
 */
export function elementViewport(element: ViewportElement, win: ViewportWindow): ViewportSource {
  return {
    read() {
      const { width, height } = element.getBoundingClientRect();
      return { cssWidth: width, cssHeight: height, dpr: win.devicePixelRatio };
    },
    subscribe(listener) {
      const observer = new win.ResizeObserver(listener);
      observer.observe(element);
      const stopWatchingResolution = watchResolution(win, listener);
      return () => {
        observer.disconnect();
        stopWatchingResolution();
      };
    },
  };
}
