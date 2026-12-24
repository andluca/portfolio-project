import { describe, expect, it } from "vitest";
import type { PaletteColor } from "../draw-op";
import { roomFrame } from "../interior";
import { drawWith, type Pen } from "../places/kit";
import { paintGrid } from "../testing";
import { defineBuilding, type Door } from "./building";

// André, 2026-12-23: every stop's building works the same, so a stop is only its design and its
// copy. The shared part: the door on the stop, how it opens, where clicks reach.

const X = 60;
const BASE = 80;
const grid = { artWidth: 120, artHeight: 90 };
const room = { width: 100, height: 60, wall: "paper", dado: "wallBlue", floor: "lightGray", floorSpeck: "concreteShade" } as const;
const interior = { room, kind: "lab" as const, furniture: [], andreAt: 40, dress: () => {} };
const sliding: Door = { width: 10, height: 8, frame: "roadDark", opens: "slide", leaf: "towerWindow", shine: "skyLow", mullion: "roadDark" };
const swinging: Door = { width: 6, height: 8, raise: 3, frame: "ipePink", opens: "swing", leaf: "wood", window: { dx: 1, dy: 1, width: 4, height: 2, lit: "amber", dark: "window" }, knob: { dy: 5, color: "glassYellow" } };
const wall = (pen: Pen, x: number, base: number) => pen(x - 20, base - 16, 40, 16, "brick");

const paint = (door: Door, state: { isLit: boolean; door: number }) => {
  const building = defineBuilding({ facade: wall, door, interior });
  return paintGrid(drawWith((pen) => building.outside.draw(pen, X, BASE, state)), grid);
};
const darkIn = (rows: (PaletteColor | undefined)[][], y: number) => rows[y].flatMap((color, x) => (color === "ink" ? [x] : []));

describe.each([
  ["sliding", sliding],
  ["swinging", swinging],
])("a %s door", (_, door) => {
  const sill = BASE - (door.raise ?? 0) - 1;

  it("closed, covers its way in; open, shows it dark, the door's width, centered on the stop", () => {
    const open = darkIn(paint(door, { isLit: false, door: 1 }), sill);

    expect(darkIn(paint(door, { isLit: false, door: 0 }), sill)).toEqual([]);
    expect(open).toHaveLength(door.width);
    expect((open[0] + open.at(-1)! + 1) / 2).toBe(X);
  });

  it("opens part way between closed and open", () => {
    const half = darkIn(paint(door, { isLit: false, door: 0.5 }), sill).length;

    expect(half).toBeGreaterThan(0);
    expect(half).toBeLessThan(door.width);
  });

  it("sits in the facade, its sill as high as it's raised", () => {
    const rows = paint(door, { isLit: false, door: 1 });

    expect(darkIn(rows, sill + 1)).toEqual([]);
    expect(darkIn(rows, sill - door.height + 1)).toHaveLength(door.width);
  });
});

describe("defineBuilding", () => {
  it("lights the door's window once reached", () => {
    const colors = (isLit: boolean) => new Set(paint(swinging, { isLit, door: 0 }).flat());

    expect(colors(true)).toContain("amber");
    expect(colors(false)).not.toContain("amber");
  });

  it("takes clicks as far as the building is drawn, on each side", () => {
    const wide = defineBuilding({ facade: (pen, x, base) => pen(x - 30, base - 10, 45, 10, "brick"), door: sliding, interior });

    expect(wide.outside.reach).toEqual({ left: 30, right: 14 });
  });

  it("draws what stands in front of the door over it", () => {
    const building = defineBuilding({ facade: wall, door: sliding, front: (pen, x, base) => pen(x, base - 4, 1, 4, "lightGray"), interior });
    const rows = paintGrid(drawWith((pen) => building.outside.draw(pen, X, BASE, { isLit: false, door: 1 })), grid);

    expect(rows[BASE - 2][X]).toBe("lightGray");
  });

  it("draws once per state and hands back the same rects after, looking like its strokes", () => {
    const { outside } = defineBuilding({ facade: wall, door: sliding, interior });
    const strokes = drawWith((pen) => outside.draw(pen, X, BASE, { isLit: true, door: 0.5 }));
    const moved = outside.ops({ isLit: true, door: 0.5 }).map((op) => ({ ...op, x: op.x + X, y: op.y + BASE }));

    expect(paintGrid(moved, grid)).toEqual(paintGrid(strokes, grid));
    expect(outside.ops({ isLit: true, door: 0.5 })).toBe(outside.ops({ isLit: true, door: 0.5 }));
    expect(outside.ops({ isLit: true, door: 1 })).not.toBe(outside.ops({ isLit: true, door: 0.5 }));
  });

  it("draws its foundations in the soil, below the ground line, and nothing there without them", () => {
    const deep = defineBuilding({ facade: wall, door: sliding, below: (pen, x, ground) => pen(x - 8, ground + 2, 16, 6, "concrete"), interior });
    const soil = (building: typeof deep) => paintGrid(drawWith((pen) => building.outside.draw(pen, X, BASE, { isLit: false, door: 0 })), grid).slice(BASE);

    expect(soil(deep)[3][X]).toBe("concrete");
    expect(soil(defineBuilding({ facade: wall, door: sliding, interior })).flat().some(Boolean)).toBe(false);
  });

  it("keeps the building's room", () => {
    expect(defineBuilding({ facade: wall, door: sliding, interior }).interior).toBe(interior);
    expect(roomFrame(room).stand).toBeLessThan(room.height);
  });
});
