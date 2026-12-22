import { describe, expect, it } from "vitest";
import { createLoop, type FrameClock, type Visibility } from "./loop";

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
