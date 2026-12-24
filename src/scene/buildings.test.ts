import { describe, expect, it } from "vitest";
import { EMPHASES, type Stop } from "@/content/schema";
import { placeStops, STOP_SPACING } from "@/domain/world";
import { makeStop } from "@/test/factories";
import { BUILDING_KINDS, BUILDING_REACH, buildingsFrom, buildingsLayer, drawStop, reachOf } from "./buildings";
import { drawWith } from "./places/kit";
import { etec as etecBuilding } from "./stops/etec";
import type { DrawOp, PaletteColor } from "./draw-op";
import { layerFrame } from "./layer";
import { paintGrid } from "./testing";

// Issue 006, step 4. Spec §3.3: kind picks the building family, emphasis its weight; lit once
// reached, dark ahead. Adding a stop is a content change only. drawStop reads only kind and
// emphasis, so every kind × emphasis below stands for every content stop of that shape.

const X = 100;
const HORIZON = 200;
const grid = { artWidth: 240, artHeight: 260 };
const draw = (stop: Stop, isLit: boolean) => drawStop({ x: X, kind: stop.kind, emphasis: stop.emphasis }, { left: 0, horizon: HORIZON }, { isLit });

const shapes = BUILDING_KINDS.flatMap((kind) => EMPHASES.map((emphasis) => ({ name: `a ${emphasis} ${kind}`, stop: makeStop({ kind, emphasis }) })));

const bounds = (ops: readonly DrawOp[]) => ({
  left: Math.min(...ops.map((op) => op.x)),
  right: Math.max(...ops.map((op) => op.x + op.width)),
  top: Math.min(...ops.map((op) => op.y)),
  bottom: Math.max(...ops.map((op) => op.y + op.height)),
});
const height = (ops: readonly DrawOp[]) => bounds(ops).bottom - bounds(ops).top;
const LIGHT: ReadonlySet<PaletteColor | undefined> = new Set<PaletteColor>(["amber", "paper"]);
/** Share of the building's painted pixels that glow. */
function lightShare(ops: readonly DrawOp[]): number {
  const pixels = paintGrid(ops, grid).flat().filter(Boolean);
  return pixels.filter((color) => LIGHT.has(color)).length / pixels.length;
}

describe("drawStop", () => {
  describe.each(shapes)("$name", ({ stop }) => {
    it("draws in whole pixels, standing on the ground line, lit or dark", () => {
      for (const isLit of [true, false]) {
        const ops = draw(stop, isLit);

        expect(ops.length).toBeGreaterThan(0);
        for (const op of ops) expect([op.x, op.y, op.width, op.height].every(Number.isInteger)).toBe(true);
        expect(bounds(ops).bottom).toBe(HORIZON);
      }
    });

    it("stays within its click reach", () => {
      const { left, right } = bounds(draw(stop, true));

      expect(left).toBeGreaterThanOrEqual(X - BUILDING_REACH);
      expect(right).toBeLessThanOrEqual(X + BUILDING_REACH + 1);
    });

    it("leaves open ground on both sides, so neighbors never touch", () => {
      const { left, right } = bounds(draw(stop, true));

      expect(left).toBeGreaterThanOrEqual(X - STOP_SPACING / 2 + 8);
      expect(right).toBeLessThanOrEqual(X + STOP_SPACING / 2 - 8);
    });

    it("lights its windows once reached, and shows no light while dark", () => {
      expect(draw(stop, true).some((op) => op.color === "amber")).toBe(true);
      expect(draw(stop, false).some((op) => LIGHT.has(op.color))).toBe(false);
    });
  });

  describe.each(BUILDING_KINDS)("a %s stop", (kind) => {
    const of = (emphasis: Stop["emphasis"], isLit = true) => draw(makeStop({ kind, emphasis }), isLit);

    it("is tallest as a landmark, then regular, then minor", () => {
      expect(height(of("landmark"))).toBeGreaterThan(height(of("regular")));
      expect(height(of("regular"))).toBeGreaterThan(height(of("minor")));
    });

    it("glows stronger as a lit landmark than as a lit regular", () => {
      expect(lightShare(of("landmark"))).toBeGreaterThan(lightShare(of("regular")));
    });
  });

  it("draws no building for the Next stop: the line runs on into the horizon", () => {
    expect(draw(makeStop({ kind: "next" }), true)).toEqual([]);
  });
});

// Issue 010, per stop: a stop with a building of its own is drawn as that building.
describe("a stop with its own building", () => {
  const etec = { id: "etec", x: X, kind: "education" as const, emphasis: "regular" as const };

  it("is drawn as its own building instead of its kind's family", () => {
    const own = drawWith((pen) => etecBuilding.outside.draw(pen, X, HORIZON, { isLit: true, door: 0 }));

    expect(paintGrid(drawStop(etec, { left: 0, horizon: HORIZON }, { isLit: true }), grid)).toEqual(paintGrid(own, grid));
  });

  it("draws its door as the walk says: open while André goes in", () => {
    const open = drawStop(etec, { left: 0, horizon: HORIZON }, { isLit: true, door: 1 });

    expect(paintGrid(open, grid)).not.toEqual(paintGrid(drawStop(etec, { left: 0, horizon: HORIZON }, { isLit: true }), grid));
  });

  it("takes clicks as far as its own building reaches; the others, their family's reach", () => {
    expect(reachOf(etec)).toEqual(etecBuilding.outside.reach);
    expect(reachOf({ id: "s" })).toEqual({ left: BUILDING_REACH, right: BUILDING_REACH });
  });
});

describe("buildingsLayer", () => {
  const stops = [makeStop({ id: "a" }), makeStop({ id: "b" }), makeStop({ id: "c" })];
  const placed = placeStops(stops);
  const layer = buildingsLayer(buildingsFrom(placed));
  const wide = { artWidth: 640, artHeight: 270 };
  const glowAround = (ops: readonly DrawOp[], x: number, left: number) =>
    ops.some((op) => op.color === "amber" && Math.abs(op.x - (x - left)) < STOP_SPACING / 2);

  it("lights the stops the walker has reached and leaves the rest dark", () => {
    const view = { camera: { x: placed[0].x - 100, y: 0 }, walker: { x: placed[1].x, mode: "arrived" as const, facing: "right" as const } };
    const frame = layerFrame(wide, 0, view, 1);
    const ops = layer.draw(frame);

    expect(placed.map((p) => glowAround(ops, p.x, frame.left))).toEqual([true, true, false]);
  });

  it("draws a wide building for as long as any of it shows: Unicamp's plate stands far to its left", () => {
    const unicamp = { ...buildingsFrom(placed)[0], id: "unicamp", x: 1000 };
    // The passage is 90 columns off the right edge; the plate, 100 to its left, still shows.
    const ops = buildingsLayer([unicamp]).draw(layerFrame(wide, 0, { camera: { x: 1000 - wide.artWidth - 90, y: 0 } }, 1));

    expect(paintGrid(ops, wide).flat().some(Boolean)).toBe(true);
  });

  it("keeps every stop dark when there is no walker (the banner)", () => {
    const ops = layer.draw(layerFrame(wide, 0, { camera: { x: placed[0].x - 100, y: 0 } }, 1));

    expect(ops.some((op) => op.color === "amber")).toBe(false);
  });
});
