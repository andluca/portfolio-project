import { describe, expect, it } from "vitest";
import { STOP_SPACING } from "@/domain/world";
import type { DrawOp, PaletteColor } from "../draw-op";
import { drawWith } from "../places/kit";
import { paintGrid } from "../testing";
import { etecInterior, etecOutside } from "./etec";

// Issue 010, per stop: ETEC after André's photo (2026-12-23). Red brick below a cream band, the
// steel-framed ribbon window upstairs, the curved concrete pergola, palms and globe lamps in
// front, the glass entrance on the stop. The glass stays blue; reached, the lamps light up.

const X = 130;
const BASE = 150;
const grid = { artWidth: 260, artHeight: 170 };
const outside = (state: { isLit: boolean; door: number }) => drawWith((pen) => etecOutside.draw(pen, X, BASE, state));
const painted = (ops: readonly DrawOp[]) => paintGrid(ops, grid);
const count = (ops: readonly DrawOp[], color: PaletteColor) => painted(ops).flat().filter((c) => c === color).length;

describe("ETEC outside", () => {
  const closed = outside({ isLit: false, door: 0 });

  it("stands on the ground line, within its click reach, clear of the next stop", () => {
    const left = Math.min(...closed.map((op) => op.x));
    const right = Math.max(...closed.map((op) => op.x + op.width));

    expect(Math.max(...closed.map((op) => op.y + op.height))).toBe(BASE);
    expect(X - left).toBeLessThanOrEqual(etecOutside.reach);
    expect(right - X).toBeLessThanOrEqual(etecOutside.reach + 1);
    expect(etecOutside.reach).toBeLessThan(STOP_SPACING / 2);
  });

  it("opens its door on the stop: the glass slides away from a dark hall centered where the walker stands", () => {
    const open = painted(outside({ isLit: false, door: 1 }));
    const doorRow = open[BASE - 6];
    const hall = doorRow.flatMap((color, x) => (color === "ink" ? [x] : []));

    expect(hall.length).toBeGreaterThan(8);
    expect(Math.abs((Math.min(...hall) + Math.max(...hall) + 1) / 2 - X)).toBeLessThanOrEqual(1);
    expect(painted(closed)[BASE - 6].filter((color) => color === "ink")).toHaveLength(0);
  });

  it("keeps its glass blue whether reached or not, and lights its lamps once reached", () => {
    const lit = outside({ isLit: true, door: 0 });

    expect(count(lit, "towerWindow")).toBe(count(closed, "towerWindow"));
    expect(count(closed, "glassYellow")).toBe(0);
    expect(count(lit, "glassYellow")).toBeGreaterThan(0);
  });
});

describe("ETEC inside", () => {
  it("is a lab: the room is furnished with desks and their computers", () => {
    expect(etecInterior.kind).toBe("lab");
    expect(etecInterior.furniture.length).toBeGreaterThan(0);
  });

  it("puts André where he stands clear of the room's edges", () => {
    expect(etecInterior.andreAt).toBeGreaterThan(0);
    expect(etecInterior.andreAt).toBeLessThan(etecInterior.room.width - 10);
  });
});
