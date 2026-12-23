import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { markArtShown, SLOW_LOAD_MS, SLOW_LOAD_SCRIPT } from "./page-load";

// Issue 010, slow load (spec §2.4): past a second without art, the page shows a loader.

const root = document.documentElement;

describe("SLOW_LOAD_SCRIPT", () => {
  beforeEach(() => vi.useFakeTimers({ toFake: ["setTimeout", "performance"] }));
  afterEach(() => {
    vi.useRealTimers();
    delete root.dataset.load;
  });

  it("marks the page slow once a second has passed since navigation began", () => {
    // The script parses 400 ms into the load: it waits out the rest of the second, not a whole one.
    vi.advanceTimersByTime(400);
    new Function(SLOW_LOAD_SCRIPT)();

    vi.advanceTimersByTime(SLOW_LOAD_MS - 400 - 1);
    expect(root.dataset.load).toBeUndefined();
    vi.advanceTimersByTime(1);
    expect(root.dataset.load).toBe("slow");
  });

  it("leaves the page alone when the art came first", () => {
    new Function(SLOW_LOAD_SCRIPT)();
    markArtShown(root);

    vi.advanceTimersByTime(SLOW_LOAD_MS);

    expect(root.dataset.load).toBe("art");
  });
});
