import { describe, expect, it } from "vitest";
import { isWayOut, layoutNeighborhood, nearestLot, pathTo, stroll, type Neighborhood, type Spot } from "./neighborhood";

// The projects' neighborhood (spec §3.8): a map laid out from the list of projects, and how André moves in it.

const named = (count: number) => Array.from({ length: count }, (_, i) => `project-${i + 1}`);
const map = layoutNeighborhood(named(7));
const overlaps = (a: { x: number; y: number; width: number; height: number }, b: typeof a) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

/** Walks a path spot by spot, as the page does, and tells where he ends up. */
function walkAlong(from: Spot, path: readonly Spot[], where: Neighborhood): Spot {
  let at = from;
  for (const spot of path) {
    for (let i = 0; i < 100 && (at.x !== spot.x || at.y !== spot.y); i++) at = stroll(at, { dx: Math.sign(spot.x - at.x), dy: Math.sign(spot.y - at.y) }, where, 1);
  }
  return at;
}

describe("layoutNeighborhood", () => {
  it("gives every project its own lot, in the list's order, row by row", () => {
    expect(map.lots.map((lot) => lot.id)).toEqual(named(7));
    const [first, second] = map.lots;
    expect(second.building.x).toBeGreaterThan(first.building.x);
    expect(second.building.y).toBe(first.building.y);
    expect(map.lots.some((lot) => lot.building.y > first.building.y)).toBe(true);
  });

  it("opens a new street when the last one is full, and nothing else moves", () => {
    const grown = layoutNeighborhood(named(12));
    expect(grown.height).toBeGreaterThan(map.height);
    expect(grown.width).toBe(map.width);
    expect(grown.lots.slice(0, 7)).toEqual(map.lots);
  });

  it("always keeps a lot for the next project, and turns the rest of its street into a park", () => {
    for (let count = 1; count <= 9; count++) {
      const { lots, nextLot, parks } = layoutNeighborhood(named(count));
      const places = [...lots.map((lot) => lot.building), nextLot, ...parks];
      places.forEach((place, i) => places.slice(i + 1).forEach((other) => expect(overlaps(place, other)).toBe(false)));
    }
  });
});

describe("stroll", () => {
  it("walks freely in any direction, diagonals included", () => {
    const at = map.entrance;
    expect(stroll(at, { dx: 1, dy: 0 }, map)).toEqual({ x: at.x + 2, y: at.y });
    expect(stroll(at, { dx: 1, dy: 1 }, map)).toEqual({ x: at.x + 2, y: at.y + 2 });
  });

  it("is stopped by a building, and slides along it on a diagonal", () => {
    const { door } = map.lots[0];
    let at = door;
    for (let i = 0; i < 30; i++) at = stroll(at, { dx: 0, dy: -1 }, map);
    expect(at.y).toBeGreaterThanOrEqual(map.lots[0].building.y + map.lots[0].building.height);

    expect(stroll(at, { dx: 1, dy: -1 }, map)).toEqual({ x: at.x + 2, y: at.y });
  });

  it("never leaves the map", () => {
    let at = map.entrance;
    for (let i = 0; i < 500; i++) at = stroll(at, { dx: 1, dy: 1 }, map);
    expect(at.x).toBeLessThan(map.width);
    expect(at.y).toBeLessThan(map.height);
  });
});

describe("isWayOut", () => {
  it("is the end of the first street he came in by, and nowhere else", () => {
    let at = map.entrance;
    for (let i = 0; i < 60; i++) at = stroll(at, { dx: -1, dy: 0 }, map);
    expect(isWayOut(at, map)).toBe(true);
    expect(isWayOut(map.entrance, map)).toBe(false);
    expect(isWayOut({ x: at.x, y: map.height - 20 }, map)).toBe(false);
  });
});

describe("nearestLot", () => {
  it("is the project whose door he's at", () => {
    for (const lot of map.lots) expect(nearestLot(lot.door, map)?.id).toBe(lot.id);
  });

  it("is none where he comes in, with nothing beside him yet", () => {
    expect(nearestLot(map.entrance, map)).toBeUndefined();
  });
});

describe("pathTo", () => {
  it("leads from the entrance to every door, around what's in the way", () => {
    for (const { door } of map.lots) expect(walkAlong(map.entrance, pathTo(map.entrance, door, map), map)).toEqual(door);
  });

  it("goes as near as it can to a spot he can't stand on", () => {
    const { building, door } = map.lots[5];
    const end = walkAlong(door, pathTo(door, { x: building.x + 20, y: building.y + 20 }, map), map);
    expect(Math.hypot(end.x - building.x - 20, end.y - building.y - 20)).toBeLessThan(40);
  });
});
