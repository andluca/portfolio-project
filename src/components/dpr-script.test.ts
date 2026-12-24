import { afterEach, describe, expect, it, vi } from "vitest";
import { DPR_SCRIPT } from "./dpr-script";

// Issue 010, performance: pixel art in HTML is its final size from the first frame, so the page
// doesn't shift when the app loads at 125% or 150% screen scaling.

describe("DPR_SCRIPT", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    document.documentElement.style.removeProperty("--dpr");
  });

  function run(dpr: number) {
    const listeners: (() => void)[] = [];
    vi.stubGlobal("devicePixelRatio", dpr);
    vi.stubGlobal("matchMedia", () => ({ addEventListener: (_: string, listener: () => void) => listeners.push(listener) }));
    new Function(DPR_SCRIPT)();
    return { zoomTo: (next: number) => (vi.stubGlobal("devicePixelRatio", next), listeners.splice(0).forEach((listener) => listener())) };
  }

  it("tells the page's CSS the screen's device pixel ratio before anything paints", () => {
    run(1.25);
    expect(document.documentElement.style.getPropertyValue("--dpr")).toBe("1.25");
  });

  it("follows browser zoom", () => {
    const { zoomTo } = run(1);
    zoomTo(1.5);
    expect(document.documentElement.style.getPropertyValue("--dpr")).toBe("1.5");
  });
});
