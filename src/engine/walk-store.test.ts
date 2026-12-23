import { describe, expect, it, vi } from "vitest";
import { ARRIVED_MS, SETTLE_MS, stopScroll, walkLayout } from "@/domain/walk";
import { createWalkStore } from "./walk-store";

// Issue 007, step 3. Spec §2.3: one small store between the walk and React. React reads only the
// current stop, so it re-renders when the stop changes, never per frame.

// Five stops 150 apart, in one place.
const XS = [1060, 1210, 1360, 1510, 1660];
const layout = walkLayout(800, XS);
const step = stopScroll(1, layout) - stopScroll(0, layout);
const make = () => createWalkStore(layout);

describe("createWalkStore", () => {
  it("has no current stop on the banner, and the first stop once the camera has dropped", () => {
    const store = make();
    expect(store.getStop()).toBe(-1);

    store.setScroll(stopScroll(0, layout), 0);

    expect(store.getStop()).toBe(0);
  });

  it("follows scroll to the nearest stop", () => {
    const store = make();

    store.setScroll(stopScroll(2, layout) + step * 0.6, 0);

    expect(store.getStop()).toBe(3);
  });

  it("tells React only when the stop changes, not on every scroll", () => {
    const store = make();
    const listener = vi.fn();
    store.subscribe(listener);

    for (let px = stopScroll(1, layout); px < stopScroll(1, layout) + 40; px += 4) store.setScroll(px, px);

    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("stops telling a listener once it unsubscribes", () => {
    const store = make();
    const listener = vi.fn();
    store.subscribe(listener)();

    store.setScroll(stopScroll(3, layout), 0);

    expect(listener).not.toHaveBeenCalled();
  });

  describe("hasWalked (for the control hint)", () => {
    it("stays false through the camera drop and at the first stop", () => {
      const store = make();
      store.setScroll(200, 0);
      store.setScroll(stopScroll(0, layout), 10);

      expect(store.hasWalked()).toBe(false);
    });

    it("turns true once the walk moves from one stop to another, telling React", () => {
      const store = make();
      store.setScroll(stopScroll(0, layout), 0);
      const listener = vi.fn();
      store.subscribe(listener);

      store.setScroll(stopScroll(1, layout), 10);
      store.setScroll(stopScroll(2, layout), 20);

      expect(store.hasWalked()).toBe(true);
      expect(listener).toHaveBeenCalledTimes(2);
    });
  });

  describe("the avatar", () => {
    it("walks the way the scroll goes", () => {
      const store = make();
      store.setScroll(stopScroll(2, layout), 0);
      expect(store.state(10).avatar).toEqual({ mode: "walking", facing: "right" });

      store.setScroll(stopScroll(1, layout), 20);
      expect(store.state(30).avatar).toEqual({ mode: "walking", facing: "left" });
    });

    it("ignores sub-pixel scroll jitter (high-density screens report half pixels)", () => {
      const store = make();
      store.setScroll(stopScroll(2, layout), 0);
      store.state(60_000);

      store.setScroll(stopScroll(2, layout) + 0.5, 60_000);

      expect(store.state(60_000).avatar.mode).toBe("idle");
    });

    it("arrives once the scroll settles on a stop, then rests", () => {
      const store = make();
      store.setScroll(stopScroll(2, layout), 0);

      expect(store.state(SETTLE_MS).avatar.mode).toBe("arrived");
      expect(store.state(SETTLE_MS + ARRIVED_MS).avatar.mode).toBe("idle");
    });

    it("catches up in one frame after a long gap (a background tab): straight to idle", () => {
      const store = make();
      store.setScroll(stopScroll(2, layout), 0);

      expect(store.state(60_000).avatar.mode).toBe("idle");
    });

    it("halts if the scroll settles between stops", () => {
      const store = make();
      store.setScroll(stopScroll(2, layout) + step / 2, 0);

      expect(store.state(SETTLE_MS).avatar.mode).toBe("idle");
    });

    it("reports each change of mode once, for data-state", () => {
      const store = make();
      const modes: string[] = [];
      store.onAvatarChange((avatar) => modes.push(avatar.mode));

      store.setScroll(stopScroll(1, layout), 0);
      store.setScroll(stopScroll(1, layout) + 1, 5);
      store.state(5 + SETTLE_MS - 1);
      store.state(5 + SETTLE_MS);

      expect(modes).toEqual(["walking", "arrived"]);
    });
  });

  it("keeps the walk where it is in stops when the layout changes (a resize)", () => {
    const store = make();
    store.setScroll(stopScroll(3, layout), 0);

    store.setLayout(walkLayout(600, XS));

    expect(store.getStop()).toBe(3);
    expect(store.layout()).toEqual(walkLayout(600, XS));
  });

  // Spec §3.6: going inside the building at the current stop.
  describe("going inside", () => {
    it("goes inside the stop it's at, from when it was asked, once", () => {
      const store = createWalkStore(layout);
      store.setScroll(stopScroll(2, layout), 0);

      expect(store.goInside(500)).toBe(true);
      expect(store.goInside(900)).toBe(false);
      expect(store.doorway()).toEqual({ stop: 2, since: 500, way: "in" });
    });

    it("goes nowhere from the banner, where there's no stop", () => {
      const store = createWalkStore(layout);

      expect(store.goInside(500)).toBe(false);
      expect(store.doorway()).toBeNull();
    });
  });

  // Coming back from a building (André, 2026-12-23): at the same stop, out of its door.
  describe("coming back", () => {
    it("arrives at a stop already standing there, without walking to it", () => {
      const store = createWalkStore(layout);

      store.arriveAt(stopScroll(2, layout));

      expect(store.getStop()).toBe(2);
      expect(store.state(0).avatar.mode).toBe("idle");
    });

    it("comes out of the building at the stop it arrived at, and can go back in", () => {
      const store = createWalkStore(layout);
      store.arriveAt(stopScroll(2, layout));

      store.comeOut(100);
      expect(store.doorway()).toEqual({ stop: 2, since: 100, way: "out" });
      expect(store.goInside(5_000)).toBe(true);
    });
  });
});
