import { describe, expect, it } from "vitest";
import { palette } from "@/styles/tokens";
import { CATALOG_COLUMNS, CATALOG_SAMPLES, catalogScene } from "./catalog";
import { STOP_SPACING } from "@/domain/world";
import { paintGrid } from "./testing";

// Issue 006, step 6. The building catalog behind /engine-test/buildings: every family side by
// side, lit on the upper shelf and dark on the lower one, so snapshots show they're distinct.

const grid = { artWidth: CATALOG_COLUMNS, artHeight: 270 };

describe("catalogScene", () => {
  const ops = catalogScene(grid);
  const painted = paintGrid(ops, grid);

  it("fits in its grid, in whole pixels and palette colors", () => {
    for (const op of ops) {
      expect([op.x, op.y, op.width, op.height].every(Number.isInteger)).toBe(true);
      expect(palette).toHaveProperty(op.color);
      expect(op.x).toBeGreaterThanOrEqual(0);
      expect(op.x + op.width).toBeLessThanOrEqual(grid.artWidth);
      expect(op.y).toBeGreaterThanOrEqual(0);
    }
  });

  it.each(CATALOG_SAMPLES)("shows the $emphasis $kind lit on the upper shelf and dark on the lower one", ({ x }) => {
    const half = grid.artHeight / 2;
    const reach = STOP_SPACING / 2 - 8;
    const glows = (rows: typeof painted) => rows.some((row) => row.slice(Math.max(0, x - reach), x + reach).includes("amber"));

    expect(glows(painted.slice(0, half))).toBe(true);
    expect(glows(painted.slice(half))).toBe(false);
  });
});
