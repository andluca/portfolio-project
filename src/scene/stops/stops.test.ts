import { describe, expect, it } from "vitest";
import { walkStops } from "@/domain/stops";
import { placeStops } from "@/domain/world";
import { reachOf } from "../buildings";
import type { DrawOp } from "../draw-op";
import { drawInterior } from "../interior";
import { drawWith } from "../places/kit";
import { paintGrid } from "../testing";
import { STOP_ART, STOP_INTERIORS } from ".";

// Issue 010, per stop: every stop drawn as its own building, and every room inside one.

const X = 130;
const BASE = 150;
const grid = { artWidth: 260, artHeight: 170 };

describe.each(Object.entries(STOP_ART))("the %s building", (_, art) => {
  const outside = (state: { isLit: boolean; door: number }) => drawWith((pen) => art.draw(pen, X, BASE, state));
  const closed = outside({ isLit: false, door: 0 });

  it("stands on the ground line, within its click reach", () => {
    const left = Math.min(...closed.map((op) => op.x));
    const right = Math.max(...closed.map((op) => op.x + op.width));

    expect(Math.max(...closed.map((op: DrawOp) => op.y + op.height))).toBe(BASE);
    expect(X - left).toBeLessThanOrEqual(art.reach.left);
    expect(right - X).toBeLessThanOrEqual(art.reach.right + 1);
  });

  it("opens its door on the stop: a dark way in, centered where the walker stands", () => {
    const doorRow = (door: number) => paintGrid(outside({ isLit: false, door }), grid)[BASE - 6];
    const dark = doorRow(1).flatMap((color, x) => (color === "ink" ? [x] : []));

    expect(dark.length).toBeGreaterThanOrEqual(4);
    expect(Math.abs((Math.min(...dark) + Math.max(...dark) + 1) / 2 - X)).toBeLessThanOrEqual(1);
    expect(doorRow(0).filter((color) => color === "ink")).toHaveLength(0);
  });

  it("lights up once reached", () => {
    expect(paintGrid(outside({ isLit: true, door: 0 }), grid)).not.toEqual(paintGrid(closed, grid));
  });
});

it("leaves open ground between every stop's building and the next one's", () => {
  const placed = placeStops(walkStops).filter(({ stop }) => stop.kind !== "next");
  placed.slice(1).forEach(({ stop, x }, i) => {
    const before = placed[i];

    expect(x - reachOf(stop).left - (before.x + reachOf(before.stop).right), `${before.stop.id} to ${stop.id}`).toBeGreaterThan(20);
  });
});

describe.each(Object.entries(STOP_INTERIORS))("the %s room", (_, interior) => {
  it("puts André where he stands, clear of the room's edges", () => {
    expect(interior.andreAt).toBeGreaterThan(0);
    expect(interior.andreAt).toBeLessThan(interior.room.width - 10);
  });

  // On phones the sheet's handle covers the middle of the floor: 72 CSS px, at 1.5 to the art pixel.
  it("stands André clear of the sheet's handle, so his feet show on phones", () => {
    const [middle, half, andre] = [interior.room.width / 2, 24, 10];

    expect(interior.andreAt + andre <= middle - half || interior.andreAt >= middle + half).toBe(true);
  });

  it("draws everything within its walls, floor and ceiling", () => {
    for (const { x, y, width, height } of drawInterior(interior)) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(x + width).toBeLessThanOrEqual(interior.room.width);
      expect(y + height).toBeLessThanOrEqual(interior.room.height);
    }
  });
});
