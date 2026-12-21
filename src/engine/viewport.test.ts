import { describe, expect, it } from "vitest";
import { elementViewport, type ViewportWindow } from "./viewport";

type Query = { media: string; listeners: Set<() => void> };

/**
 * A window whose devicePixelRatio and element size the test changes. Like a browser, a
 * `(resolution: Ndppx)` query fires "change" whenever its match flips, and a ResizeObserver
 * calls back when its element resizes, until disconnected.
 */
function fakeWindow(initialDpr: number) {
  const queries: Query[] = [];
  const observers = new Set<() => void>();

  const win: ViewportWindow = {
    devicePixelRatio: initialDpr,
    matchMedia(media) {
      const query: Query = { media, listeners: new Set() };
      queries.push(query);
      return {
        addEventListener: (_type, listener) => query.listeners.add(listener),
        removeEventListener: (_type, listener) => query.listeners.delete(listener),
      };
    },
    ResizeObserver: class {
      private readonly callback: () => void;
      constructor(callback: () => void) {
        this.callback = callback;
      }
      observe() {
        observers.add(this.callback);
      }
      disconnect() {
        observers.delete(this.callback);
      }
    },
  };

  const matches = (query: Query, dpr: number) => query.media === `(resolution: ${dpr}dppx)`;

  return {
    win,
    changeDpr(next: number) {
      const previous = win.devicePixelRatio;
      win.devicePixelRatio = next;
      queries
        .filter((query) => matches(query, previous) !== matches(query, next))
        .flatMap((query) => [...query.listeners])
        .forEach((listener) => listener());
    },
    resizeElement() {
      [...observers].forEach((callback) => callback());
    },
  };
}

function fakeElement(width: number, height: number) {
  return { getBoundingClientRect: () => ({ width, height }) };
}

function setup() {
  const browser = fakeWindow(1);
  const viewport = elementViewport(fakeElement(1920, 1080), browser.win);
  let notified = 0;
  const unsubscribe = viewport.subscribe(() => notified++);
  return { ...browser, viewport, unsubscribe, notified: () => notified };
}

describe("elementViewport", () => {
  it("reads the element's CSS size and the window's devicePixelRatio", () => {
    const { win, changeDpr } = fakeWindow(1);
    const viewport = elementViewport(fakeElement(998.4, 700), win);
    changeDpr(1.25);

    expect(viewport.read()).toEqual({ cssWidth: 998.4, cssHeight: 700, dpr: 1.25 });
  });

  it("tells its listener when the element resizes", () => {
    const { resizeElement, notified } = setup();

    resizeElement();

    expect(notified()).toBe(1);
  });

  it("tells its listener when devicePixelRatio changes, and keeps listening at the new ratio", () => {
    const { changeDpr, notified } = setup();

    changeDpr(2);
    changeDpr(1.5);
    changeDpr(1.5);

    expect(notified()).toBe(2);
  });

  it("stops telling its listener after unsubscribe", () => {
    const { changeDpr, resizeElement, unsubscribe, notified } = setup();

    unsubscribe();
    resizeElement();
    changeDpr(2);

    expect(notified()).toBe(0);
  });
});
