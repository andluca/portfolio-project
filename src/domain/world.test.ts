import { describe, expect, it } from "vitest";
import { makeStop } from "@/test/factories";
import { walkStops } from "./stops";
import { FIRST_STOP_X, placeStops, STOP_SPACING } from "./world";

// Issue 006, step 1. Each stop stands at a world x along the ground line, in walk order.

describe("placeStops", () => {
  it("places every stop in walk order, evenly spaced", () => {
    const placed = placeStops(walkStops);

    expect(placed.map((p) => p.stop.id)).toEqual(walkStops.map((s) => s.id));
    placed.slice(1).forEach((p, i) => expect(p.x - placed[i].x).toBe(STOP_SPACING));
  });

  it("starts the walk past the banner's opening view, on screens up to 688 columns (3440×1440)", () => {
    const [first] = placeStops([makeStop()]);
    // A building stays within ±(spacing/2 − 8) of its x (scene/buildings.test).
    const buildingReach = STOP_SPACING / 2 - 8;

    expect(first.x).toBe(FIRST_STOP_X);
    expect(FIRST_STOP_X - buildingReach).toBeGreaterThanOrEqual(688);
  });

  it("places nothing when there are no stops", () => {
    expect(placeStops([])).toEqual([]);
  });
});
