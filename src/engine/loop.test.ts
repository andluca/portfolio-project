import { describe, expect, it } from "vitest";
import { createLoop, eitherHidden, onScreenVisibility, type FrameClock, type ObserverWindow, type Visibility } from "./loop";

/** A clock the test advances by hand, one browser frame at a time. */
function fakeClock(): FrameClock & { frame(ms?: number): void } {
  let nextId = 1;
  let now = 0;
  const pending = new Map<number, (time: number) => void>();
  return {
    requestFrame(callback) {
      pending.set(nextId, callback);
      return nextId++;
    },
    cancelFrame(id) {
      pending.delete(id);
    },
    frame(ms = 16) {
      now += ms;
      const due = [...pending.values()];
      pending.clear();
      due.forEach((callback) => callback(now));
    },
  };
}

function fakeVisibility(isHidden = false): Visibility & { set(hidden: boolean): void } {
  let hidden = isHidden;
  const listeners = new Set<() => void>();
  return {
    isHidden: () => hidden,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    set(value) {
      hidden = value;
      listeners.forEach((listener) => listener());
    },
  };
}

function setup({ hidden = false } = {}) {
  const clock = fakeClock();
  const visibility = fakeVisibility(hidden);
  const frames: number[] = [];
  const loop = createLoop({ clock, visibility, onFrame: (time) => frames.push(time) });
  return { clock, visibility, frames, loop };
}

describe("createLoop", () => {
  it("doesn't tick before it starts", () => {
    const { clock, frames } = setup();

    clock.frame();

    expect(frames).toEqual([]);
  });

  it("ticks once per browser frame while running, with the frame time", () => {
    const { clock, frames, loop } = setup();

    loop.start();
    clock.frame(16);
    clock.frame(17);
    clock.frame(16);

    expect(frames).toEqual([16, 33, 49]);
  });

  it("stops ticking on stop()", () => {
    const { clock, frames, loop } = setup();

    loop.start();
    clock.frame();
    loop.stop();
    clock.frame();
    clock.frame();

    expect(frames).toHaveLength(1);
  });

  it("ticks once per frame even when started twice", () => {
    const { clock, frames, loop } = setup();

    loop.start();
    loop.start();
    clock.frame();

    expect(frames).toHaveLength(1);
  });

  describe("when the tab is hidden", () => {
    it("pauses, and resumes when the tab is visible again", () => {
      const { clock, visibility, frames, loop } = setup();

      loop.start();
      clock.frame(16);
      visibility.set(true);
      clock.frame(16);
      clock.frame(16);
      visibility.set(false);
      clock.frame(16);

      expect(frames).toEqual([16, 64]);
    });

    it("waits for the tab to be visible when started hidden", () => {
      const { clock, visibility, frames, loop } = setup({ hidden: true });

      loop.start();
      clock.frame();
      visibility.set(false);
      clock.frame();

      expect(frames).toHaveLength(1);
    });

    it("stays stopped after stop(), even when the tab comes back", () => {
      const { clock, visibility, frames, loop } = setup();

      loop.start();
      visibility.set(true);
      loop.stop();
      visibility.set(false);
      clock.frame();

      expect(frames).toEqual([]);
    });
  });
});

// Issue 010: the city is alive, so a canvas repaints every animation step. One scrolled out of view
// (the phone path has a canvas per stop) pauses like a background tab.

describe("eitherHidden", () => {
  it("is hidden while any of its parts is, and tells its listener when any changes", () => {
    const tab = fakeVisibility();
    const screen = fakeVisibility();
    const both = eitherHidden(tab, screen);
    const heard: boolean[] = [];
    both.subscribe(() => heard.push(both.isHidden()));

    expect(both.isHidden()).toBe(false);
    screen.set(true);
    tab.set(true);
    screen.set(false);
    tab.set(false);

    expect(heard).toEqual([true, true, true, false]);
  });

  it("pauses a loop while its canvas is off screen, though the tab is visible", () => {
    const clock = fakeClock();
    const screen = fakeVisibility();
    const frames: number[] = [];
    const loop = createLoop({ clock, visibility: eitherHidden(fakeVisibility(), screen), onFrame: (time) => frames.push(time) });
    loop.start();
    clock.frame();
    screen.set(true);
    clock.frame();
    screen.set(false);
    clock.frame();

    expect(frames).toEqual([16, 48]);
  });
});

describe("onScreenVisibility", () => {
  /** An IntersectionObserver the test drives: `scroll(isOnScreen)` reports the element in or out of view. */
  function fakeObserver() {
    const observers: { callback: (entries: { isIntersecting: boolean }[]) => void; disconnected: boolean }[] = [];
    class FakeIntersectionObserver {
      private readonly entry: (typeof observers)[number];
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        this.entry = { callback, disconnected: false };
        observers.push(this.entry);
      }
      observe() {}
      disconnect() {
        this.entry.disconnected = true;
      }
    }
    return {
      win: { IntersectionObserver: FakeIntersectionObserver } as unknown as ObserverWindow,
      scroll: (isOnScreen: boolean) => observers.filter((o) => !o.disconnected).forEach((o) => o.callback([{ isIntersecting: isOnScreen }])),
      observers,
    };
  }

  it("counts as visible until told otherwise, then follows its element in and out of view", () => {
    const { win, scroll } = fakeObserver();
    const visibility = onScreenVisibility({} as Element, win);
    const heard: boolean[] = [];
    visibility.subscribe(() => heard.push(visibility.isHidden()));

    expect(visibility.isHidden()).toBe(false);
    scroll(false);
    scroll(true);

    expect(heard).toEqual([true, false]);
  });

  it("stops watching once nothing listens", () => {
    const { win, observers } = fakeObserver();
    const unsubscribe = onScreenVisibility({} as Element, win).subscribe(() => {});
    unsubscribe();

    expect(observers.every((o) => o.disconnected)).toBe(true);
  });
});
