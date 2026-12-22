import { describe, expect, it } from "vitest";
import { EMPHASES, type Stop } from "@/content/schema";
import { walkStops } from "@/domain/stops";
import { placeStops, STOP_SPACING } from "@/domain/world";
import { palette } from "@/styles/tokens";
import { makeStop } from "@/test/factories";
import { BUILDING_KINDS, BUILDING_REACH, buildingsFrom, buildingsLayer, drawStop } from "./buildings";
import type { DrawOp, PaletteColor } from "./draw-op";
import { layerFrame } from "./layer";
import { paintGrid } from "./testing";

// Issue 006, step 4. Spec §3.3: kind picks the building family, emphasis its weight; lit once
// reached, dark ahead. Adding a stop is a content change only.

const X = 100;
const HORIZON = 200;
const grid = { artWidth: 240, artHeight: 260 };
const draw = (stop: Stop, isLit: boolean) => drawStop({ x: X, kind: stop.kind, emphasis: stop.emphasis }, { left: 0, horizon: HORIZON }, { isLit });

const contentStops = walkStops.filter((s) => s.kind !== "next").map((stop) => ({ name: stop.id, stop }));
const madeUpStops = BUILDING_KINDS.flatMap((kind) =>
  EMPHASES.map((emphasis) => ({ name: `made-up ${emphasis} ${kind}`, stop: makeStop({ kind, emphasis }) })),
);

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
  describe.each([...contentStops, ...madeUpStops])("$name", ({ stop }) => {
    it.each([true, false])("draws in whole pixels and palette colors, standing on the ground line (lit: %s)", (isLit) => {
      const ops = draw(stop, isLit);

      expect(ops.length).toBeGreaterThan(0);
      for (const op of ops) {
        expect([op.x, op.y, op.width, op.height].every(Number.isInteger)).toBe(true);
        expect(palette).toHaveProperty(op.color);
      }
      expect(bounds(ops).bottom).toBe(HORIZON);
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

  it("keeps every stop dark when there is no walker (the banner)", () => {
    const ops = layer.draw(layerFrame(wide, 0, { camera: { x: placed[0].x - 100, y: 0 } }, 1));

    expect(ops.some((op) => op.color === "amber")).toBe(false);
  });
});
