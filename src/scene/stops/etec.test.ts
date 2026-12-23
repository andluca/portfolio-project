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
});
