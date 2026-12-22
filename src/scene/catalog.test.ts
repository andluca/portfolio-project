import { describe, expect, it } from "vitest";
import { CATALOG_COLUMNS, CATALOG_SAMPLES, catalogScene } from "./catalog";
import { STOP_SPACING } from "@/domain/world";
import { paintGrid } from "./testing";

// Issue 006, step 6. The building catalog behind /engine-test/buildings: every family side by
// side, lit on the upper shelf and dark on the lower one, so snapshots show they're distinct.

const grid = { artWidth: CATALOG_COLUMNS, artHeight: 270 };

describe("catalogScene", () => {
  const ops = catalogScene(grid);
  const painted = paintGrid(ops, grid);

  it("fits in its grid, in whole pixels", () => {
    for (const op of ops) {
      expect([op.x, op.y, op.width, op.height].every(Number.isInteger)).toBe(true);
      expect(op.x).toBeGreaterThanOrEqual(0);
      expect(op.x + op.width).toBeLessThanOrEqual(grid.artWidth);
      expect(op.y).toBeGreaterThanOrEqual(0);
    }
  });

  it("shows every kind and emphasis lit on the upper shelf and dark on the lower one", () => {
    const half = grid.artHeight / 2;
    const reach = STOP_SPACING / 2 - 8;

    for (const { kind, emphasis, x } of CATALOG_SAMPLES) {
      const glows = (rows: typeof painted) => rows.some((row) => row.slice(Math.max(0, x - reach), x + reach).includes("amber"));

      expect(glows(painted.slice(0, half)), `${emphasis} ${kind}, lit`).toBe(true);
      expect(glows(painted.slice(half)), `${emphasis} ${kind}, dark`).toBe(false);
    }
  });
});
