/**
 * The projects' neighborhood (spec §3.8, André 2026-12-24): a map seen from above, laid out from
 * the list of projects, that he walks in every direction. Pure geometry, in art pixels: the scene
 * draws it (scene/neighborhood) and the page walks it.
 */

export type Spot = { x: number; y: number };
export type Area = { x: number; y: number; width: number; height: number };
/** A project's lot: its building's footprint, and the spot in front of its door. */
export type Lot = { id: string; building: Area; door: Spot };
export type Neighborhood = {
  width: number;
  height: number;
  lots: readonly Lot[];
  /** Kept for the next project, always. */
  nextLot: Area;
  /** The rest of the last street. */
  parks: readonly Area[];
  /** Between the lots. */
  trees: readonly Area[];
  /** The streets' roads, across, and the two avenues that join them, down. */
  streets: readonly Area[];
  avenues: readonly Area[];
  /** Where he stands once he has come in, on the first street; the way out is behind him, on the left. */
  entrance: Spot;
};

const LOTS_ACROSS = 4;
const LOT = { width: 74, height: 72 };
export const BUILDING = { width: 48, height: 42 } as const;
const TREE = { width: 12, height: 11 };
/** Grass between a building and the sidewalk. */
const GARDEN = 9;
const AVENUE = 26;
/** A street with its sidewalks. */
const STREET = 26;
const MARGIN = { top: 10, bottom: 16 };
/** The space his feet take, around the spot he stands on. */
const FEET = { side: 3, up: 3 };
/** How close to the map's edge he can stand. */
const EDGE = 5;
/** Art pixels per step. */
export const STRIDE = 2;
/** From how far a door's project counts as the one he's at. */
const AT_DOOR = { across: LOT.width / 2, away: 26 };

/** The map for these projects, in their order: four to a street, always with a lot left for the next one. */
export function layoutNeighborhood(ids: readonly string[]): Neighborhood {
  const rows = Math.ceil((ids.length + 1) / LOTS_ACROSS);
  const width = AVENUE * 2 + LOTS_ACROSS * LOT.width;
  const height = MARGIN.top + rows * (LOT.height + STREET) + MARGIN.bottom;
  const buildingAt = (index: number): Area => ({
    x: AVENUE + (index % LOTS_ACROSS) * LOT.width + (LOT.width - BUILDING.width) / 2,
    y: MARGIN.top + Math.floor(index / LOTS_ACROSS) * (LOT.height + STREET) + LOT.height - GARDEN - BUILDING.height,
    ...BUILDING,
  });
  const streetY = (row: number) => MARGIN.top + row * (LOT.height + STREET) + LOT.height;
  const free = Array.from({ length: rows * LOTS_ACROSS - ids.length }, (_, i) => buildingAt(ids.length + i));
  return {
    width,
    height,
    lots: ids.map((id, i) => {
      const building = buildingAt(i);
      return { id, building, door: { x: building.x + building.width / 2, y: building.y + building.height + FEET.up + 3 } };
    }),
    nextLot: free[0],
    parks: free.slice(1),
    trees: Array.from({ length: rows }, (_, row) => row).flatMap((row) =>
      Array.from({ length: LOTS_ACROSS - 1 }, (_, column) => ({ x: AVENUE + (column + 1) * LOT.width - TREE.width / 2, y: streetY(row) - GARDEN - BUILDING.height + 8, ...TREE })),
    ),
    streets: Array.from({ length: rows }, (_, row) => ({ x: 0, y: streetY(row), width, height: STREET })),
    avenues: [0, width - AVENUE].map((x) => ({ x, y: 0, width: AVENUE, height })),
    entrance: { x: 24, y: streetY(0) + STREET / 2 },
  };
}

const overlaps = (a: Area, b: Area) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

/** What he can't walk through: the buildings, the lot being built on, the trees, and each park's pond. */
export function solidsOf({ lots, nextLot, parks, trees }: Pick<Neighborhood, "lots" | "nextLot" | "parks" | "trees">): Area[] {
  return [...lots.map(({ building }) => building), nextLot, ...trees, ...parks.map(pondOf)];
}

/** A park's pond, in the middle of it: the rest is grass to walk on. */
export function pondOf({ x, y, width, height }: Area): Area {
  return { x: x + 8, y: y + 14, width: width - 16, height: height - 24 };
}

function canStand({ x, y }: Spot, map: Neighborhood, solids = solidsOf(map)): boolean {
  if (x < EDGE || x > map.width - EDGE || y < EDGE + FEET.up || y > map.height - EDGE) return false;
  const feet = { x: x - FEET.side, y: y - FEET.up, width: FEET.side * 2, height: FEET.up };
  return !solids.some((solid) => overlaps(feet, solid));
}

/** One step in a direction, each way on its own, so he slides along what stops him. */
export function stroll(at: Spot, { dx, dy }: { dx: number; dy: number }, map: Neighborhood, stride = STRIDE): Spot {
  const across = { x: at.x + dx * stride, y: at.y };
  const x = dx !== 0 && canStand(across, map) ? across.x : at.x;
  const down = { x, y: at.y + dy * stride };
  return { x, y: dy !== 0 && canStand(down, map) ? down.y : at.y };
}

/** Whether he's at the end of the first street, where he came in: a step further left and he's out. */
export function isWayOut({ x, y }: Spot, { streets: [first] }: Neighborhood): boolean {
  return x <= EDGE + STRIDE && y >= first.y && y <= first.y + first.height;
}

/** The project whose door he's at, if any: the nearest one within reach, seen from the front. */
export function nearestLot({ x, y }: Spot, { lots }: Pick<Neighborhood, "lots">): Lot | undefined {
  const near = lots.filter(({ door }) => Math.abs(door.x - x) <= AT_DOOR.across && Math.abs(door.y - y) <= AT_DOOR.away);
  const distance = ({ door }: Lot) => Math.hypot(door.x - x, door.y - y);
  return near.sort((a, b) => distance(a) - distance(b))[0];
}

/** The size of the squares a path is looked for in. */
const CELL = 4;
const WAYS = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;

/**
 * The way from one spot to another around what's between them, as the corners to walk to; to a spot
 * he can't stand on, as near as he can get. The first spot is where he is.
 */
export function pathTo(from: Spot, to: Spot, map: Neighborhood): Spot[] {
  const solids = solidsOf(map);
  const columns = Math.floor(map.width / CELL);
  const spotOf = (cell: number): Spot => ({ x: (cell % columns) * CELL + CELL / 2, y: Math.floor(cell / columns) * CELL + CELL / 2 });
  const cellOf = ({ x, y }: Spot) => Math.floor(y / CELL) * columns + Math.floor(x / CELL);
  const distance = (cell: number) => Math.hypot(spotOf(cell).x - to.x, spotOf(cell).y - to.y);

  const start = cellOf(from);
  const cameFrom = new Map<number, number>([[start, start]]);
  let nearest = start;
  for (const queue = [start]; queue.length > 0; ) {
    const cell = queue.shift()!;
    if (distance(cell) < distance(nearest)) nearest = cell;
    if (cell === cellOf(to)) break;
    for (const [dx, dy] of WAYS) {
      const next = cell + dx + dy * columns;
      if (cameFrom.has(next) || !canStand(spotOf(next), map, solids)) continue;
      cameFrom.set(next, cell);
      queue.push(next);
    }
  }

  const cells = [nearest];
  while (cells[0] !== start) cells.unshift(cameFrom.get(cells[0])!);
  const spots = cells.map(spotOf);
  const corners = spots.filter((spot, i) => i === 0 || i === spots.length - 1 || (spot.x - spots[i - 1].x) * (spots[i + 1].y - spot.y) !== (spot.y - spots[i - 1].y) * (spots[i + 1].x - spot.x));
  return canStand(to, map, solids) ? [...corners, to] : corners;
}
