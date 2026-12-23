import { afterEach, describe, expect, it, vi } from "vitest";
import { crossedDoorway, markDoorway } from "./doorway-flag";

// Spec §3.6: only a page reached through the transition plays its side of it.

afterEach(() => {
  vi.useRealTimers();
  sessionStorage.clear();
});

describe("the doorway flag", () => {
  it("tells the other side he just crossed, the way he crossed", () => {
    markDoorway("out");

    expect(crossedDoorway("out")).toBe(true);
    expect(crossedDoorway("in")).toBe(false);
  });

  it("is a moment: a visit later on shows the page at once", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    markDoorway("in");
    vi.advanceTimersByTime(5_000);

    expect(crossedDoorway("in")).toBe(false);
  });
});
