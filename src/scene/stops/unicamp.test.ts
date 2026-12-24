import { describe, expect, it } from "vitest";
import type { PaletteColor } from "../draw-op";
import { drawWith } from "../places/kit";
import { paintGrid } from "../testing";
import { unicamp } from "./unicamp";

// Issue 010, per stop: Unicamp after André's photos (2026-12-23): the plate, the Ciclo Básico 1, a
// lecture hall inside.

const X = 130;
const BASE = 150;
const outside = (isLit: boolean) => paintGrid(drawWith((pen) => unicamp.outside.draw(pen, X, BASE, { isLit, door: 0 })), { artWidth: 260, artHeight: 170 });
const columnsOf = (rows: (PaletteColor | undefined)[][], color: PaletteColor) => rows.flatMap((row) => row.flatMap((each, x) => (each === color ? [x] : [])));

describe("Unicamp outside", () => {
  it("stands its plate on the road's side, clear of the way in", () => {
    const plate = columnsOf(outside(false), "stone");

    expect(plate.length).toBeGreaterThan(0);
    expect(Math.max(...plate)).toBeLessThan(X - 10);
  });

  it("lights its galleries on both wings once reached, dark until then", () => {
    const lit = columnsOf(outside(true), "amber");

    expect(columnsOf(outside(false), "amber")).toEqual([]);
    expect(lit.some((x) => x < X)).toBe(true);
    expect(lit.some((x) => x > X)).toBe(true);
  });
});
