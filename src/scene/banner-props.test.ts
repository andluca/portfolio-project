import { describe, expect, it } from "vitest";
import { drawBannerProps } from "./banner-props";
import type { PaletteColor } from "./draw-op";
import { layerFrame, type WorldView } from "./layer";

// Issue 010: André on the banner hill with his laptop. When he gets up to walk, he leaves it there.

const colors = (view: WorldView) => new Set<PaletteColor>(drawBannerProps(layerFrame({ artWidth: 480, artHeight: 270 }, 0, view, 1)).map((op) => op.color));

describe("the banner hill", () => {
  it("has him and his laptop on it; only the laptop once he's up and walking", () => {
    const sitting = colors({ camera: { x: 0, y: 0 } });
    const gone = colors({ camera: { x: 0, y: 0 }, walker: { x: 600, mode: "walking", facing: "right" } });

    expect([sitting.has("skin"), sitting.has("laptopLid")]).toEqual([true, true]);
    expect([gone.has("skin"), gone.has("laptopLid")]).toEqual([false, true]);
  });

  it("draws nothing once the walk has left the hill behind, off screen", () => {
    expect(colors({ camera: { x: 2000, y: 0 }, walker: { x: 2160, mode: "walking", facing: "right" } }).size).toBe(0);
  });
});
