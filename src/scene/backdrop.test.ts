import { describe, expect, it } from "vitest";
import type { Place } from "@/content/schema";
import { layerFrame } from "./layer";
import { paintGrid } from "./testing";
import { createWorld, walkView } from "./world";

// Issue 010: the horizon follows André's career. What each city looks like isn't tested; that a
// stop's place picks the city behind it is.

const grid = { artWidth: 480, artHeight: 270 };

describe("the horizon behind a stop", () => {
  it("is its place's city, whichever stop stands there", () => {
    const cityBehind = (id: string, place: Place) => {
      const { layers } = createWorld([{ id, x: 2000, place }]);
      const view = walkView(grid, { x: 2000, mode: "idle", facing: "right" });
      const city = layers.find((layer) => layer.name === "backdrop")!;
      return JSON.stringify(paintGrid(city.draw(layerFrame(grid, 0, view, city.factor)), grid));
    };
    const behindEtec = (["rio-preto", "campinas", "road"] as const).map((place) => cityBehind("etec", place));

    expect(new Set(behindEtec).size).toBe(3);
    expect(cityBehind("advolve", "campinas")).toBe(behindEtec[1]);
  });
});
