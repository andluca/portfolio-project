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
 * The canvas container's CSS size and the window's devicePixelRatio. Measuring the container instead
 * of window.innerWidth keeps a classic scrollbar out of the width. Changes come from a ResizeObserver
 * on the container and from a `(resolution)` query, which matches one ratio only and so is re-armed
 * at the new ratio after each change (moving between screens changes the ratio without a resize).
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

      let ratioQuery = watchRatio();
      function watchRatio() {
        const query = win.matchMedia(`(resolution: ${win.devicePixelRatio}dppx)`);
        query.addEventListener("change", onRatioChange);
        return query;
      }
      function onRatioChange() {
        ratioQuery.removeEventListener("change", onRatioChange);
        ratioQuery = watchRatio();
        listener();
      }

      return () => {
        observer.disconnect();
        ratioQuery.removeEventListener("change", onRatioChange);
      };
    },
  };
}
