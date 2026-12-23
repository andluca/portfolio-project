import { describe, expect, it } from "vitest";
import { drawInterior, type Interior } from "./interior";
import { paintGrid } from "./testing";

// Issue 010, per stop (spec §3.6): every building's inside shares one room, its furniture by room
// type, and the building's own things over it.

const room = { width: 120, height: 60, wall: "paper", dado: "wallBlue", floor: "lightGray", floorSpeck: "concreteShade" } as const;
const makeInterior = (overrides: Partial<Interior> = {}): Interior => ({ room, kind: "lab", furniture: [], andreAt: 60, dress: () => {}, ...overrides });
const paint = (interior: Interior) => paintGrid(drawInterior(interior), { artWidth: room.width, artHeight: room.height });

describe("drawInterior", () => {
  it("fills the room from wall to wall, ceiling to floor", () => {
    expect(paint(makeInterior()).flat().every(Boolean)).toBe(true);
  });

  it("paints the wall in its two tones over a floor", () => {
    const colors = new Set(paint(makeInterior()).flat());

    for (const color of [room.wall, room.dado, room.floor]) expect(colors).toContain(color);
  });

  it("furnishes the room for its type wherever the building puts a piece", () => {
    const bare = paint(makeInterior());
    const furnished = paint(makeInterior({ furniture: [40] }));
    const changed = (from: number, to: number) => furnished.some((row, y) => row.slice(from, to).some((color, x) => color !== bare[y][from + x]));

    expect(changed(40, 60)).toBe(true);
    expect(changed(80, 120)).toBe(false);
  });

  it("draws the building's own things over the room and its furniture", () => {
    const dressed = paint(makeInterior({ furniture: [40], dress: (pen) => pen(44, 30, 2, 2, "red") }));

    expect(dressed[30][44]).toBe("red");
  });
});
