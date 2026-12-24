import { describe, expect, it } from "vitest";
import { walkStops } from "@/domain/stops";
import { buildingsLayer, drawStop } from "./buildings";
import { layerFrame } from "./layer";
import { STOP_ART, STOP_INTERIORS } from "./stops";
import { paintGrid } from "./testing";

// Spec §3.3: every stop is drawn as its own building, lit once reached, dark ahead. What a
// building looks like isn't tested (docs/adding-a-building.md); how they're all drawn is.

const grid = { artWidth: 640, artHeight: 270 };
const HORIZON = 200;

describe("every stop on the walk", () => {
  it("has a building, and a room behind it if it has a page inside; the projects' page is a neighborhood instead", () => {
    for (const { id, inside } of walkStops) {
      expect(STOP_ART, id).toHaveProperty([id]);
      if (inside && id !== "projects") expect(STOP_INTERIORS[id], id).toBeDefined();
    }
  });
});

describe("drawStop", () => {
  it("draws the door as the walk says: open while André goes in", () => {
    const painted = (door: number) => paintGrid(drawStop({ id: "etec", x: 100 }, { left: 0, horizon: HORIZON }, { isLit: true, door }), grid);

    expect(painted(1)).not.toEqual(painted(0));
  });
});

describe("buildingsLayer", () => {
  const paintedAt = (building: { id: string; x: number }, cameraX: number, walkerX?: number) => {
    const walker = walkerX === undefined ? undefined : { x: walkerX, mode: "arrived" as const, facing: "right" as const };
    const frame = layerFrame(grid, 0, { camera: { x: cameraX, y: 0 }, walker }, 1);
    const as = (isLit: boolean) => paintGrid(drawStop(building, frame, { isLit }), grid);
    return { painted: paintGrid(buildingsLayer([{ ...building, place: "campinas" }]).draw(frame), grid), lit: as(true), dark: as(false) };
  };

  it("lights a stop once the walker has reached it; before, and on the banner, it's dark", () => {
    const etec = { id: "etec", x: 1000 };
    const reached = paintedAt(etec, 800, 1000);
    const ahead = paintedAt(etec, 800, 900);
    const banner = paintedAt(etec, 800);

    expect(reached.lit).not.toEqual(reached.dark);
    expect(reached.painted).toEqual(reached.lit);
    expect(ahead.painted).toEqual(ahead.dark);
    expect(banner.painted).toEqual(banner.dark);
  });

  it("draws a wide building for as long as any of it shows: Unicamp's plate stands far to its left", () => {
    // The passage is 90 columns off the right edge; the plate, 100 to its left, still shows.
    expect(paintedAt({ id: "unicamp", x: 1000 }, 1000 - grid.artWidth - 90).painted.flat().some(Boolean)).toBe(true);
  });
});
