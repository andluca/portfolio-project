import { describe, expect, it } from "vitest";
import { makeStop } from "@/test/factories";
import { walkStops } from "./stops";
import { FIRST_STOP_X, MONUMENT_GROUND, placeSpans, placeStops, ROAD_GAP, STOP_SPACING } from "./world";

// Issue 006, step 1. Each stop stands at a world x along the ground line, in walk order.

describe("placeStops", () => {
  it("places every stop in walk order", () => {
    expect(placeStops(walkStops).map((p) => p.stop.id)).toEqual(walkStops.map((s) => s.id));
  });

  it("leaves open ground between a monument and its neighbor in the same place", () => {
    const placed = placeStops([makeStop({ isMonument: true }), makeStop(), makeStop()]);

    expect(placed.map((p) => p.x - FIRST_STOP_X)).toEqual([0, STOP_SPACING + MONUMENT_GROUND, 2 * STOP_SPACING + MONUMENT_GROUND]);
  });

  // Issue 010: the walk travels between cities, so a change of place adds a stretch of road.
  it("adds a stretch of road where the walk moves to another place", () => {
    const placed = placeStops([
      makeStop({ place: "rio-preto" }),
      makeStop({ place: "rio-preto" }),
      makeStop({ place: "campinas" }),
      makeStop({ place: "campinas" }),
      makeStop({ place: "road" }),
    ]);

    expect(placed.map((p) => p.x - FIRST_STOP_X)).toEqual([
      0,
      STOP_SPACING,
      2 * STOP_SPACING + ROAD_GAP,
      3 * STOP_SPACING + ROAD_GAP,
      4 * STOP_SPACING + 2 * ROAD_GAP,
    ]);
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

describe("placeSpans", () => {
  it("gives each place the stretch from its first stop to its last, in walk order", () => {
    const placed = placeStops([
      makeStop({ place: "rio-preto" }),
      makeStop({ place: "rio-preto" }),
      makeStop({ place: "campinas" }),
      makeStop({ place: "road" }),
    ]);

    expect(placeSpans(placed.map(({ stop, x }) => ({ place: stop.place, x })))).toEqual([
      { place: "rio-preto", from: placed[0].x, to: placed[1].x },
      { place: "campinas", from: placed[2].x, to: placed[2].x },
      { place: "road", from: placed[3].x, to: placed[3].x },
    ]);
  });

  it("has no spans without stops", () => {
    expect(placeSpans([])).toEqual([]);
  });
});
