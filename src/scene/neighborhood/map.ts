import type { ProjectBuilding } from "@/content/schema";
import { pondOf, type Area, type Neighborhood } from "@/domain/neighborhood";
import type { RectOp } from "../draw-op";
import { flatten } from "../flatten";
import { drawWith, jitter, type Pen } from "../places/kit";
import { drawBuilding, drawNextLot } from "./buildings";

/** The neighborhood from above (spec §3.8): the ground, then what stands on it. Drawn once, as few rects as it takes. */
export function drawNeighborhood(map: Neighborhood, buildings: readonly ProjectBuilding[]): RectOp[] {
  return flatten(
    drawWith((pen) => {
      grass(pen, map);
      roads(pen, map);
      map.lots.forEach(({ building: { x, y }, door }, i) => {
        path(pen, door.x, y, map);
        drawBuilding(pen, buildings[i], x, y, i + 1);
      });
      drawNextLot(pen, map.nextLot.x, map.nextLot.y);
      map.parks.forEach((park, i) => drawPark(pen, park, i));
      map.trees.forEach((tree, i) => drawTree(pen, tree, i));
      gate(pen, map);
    }),
  );
}

function grass(pen: Pen, { width, height }: Neighborhood): void {
  pen(0, 0, width, height, "hillMid");
  for (let y = 5; y < height; y += 9) {
    for (let x = Math.floor(jitter(y) * 14); x < width; x += 14 + Math.floor(jitter(x + y) * 12)) {
      const kind = jitter(x * 3 + y);
      if (kind < 0.12) pen(x, y, 2, 2, kind < 0.06 ? "ipePink" : "sun");
      else pen(x, y, 3, 1, kind < 0.6 ? "grassLight" : "hillMidDark");
    }
  }
  // a hedge around it all
  for (const [y, rows] of [[0, 5], [height - 4, 4]] as const) {
    pen(0, y, width, rows, "tree");
    for (let x = 2; x < width; x += 7) pen(x, y + 1, 3, 1, "treeLight");
  }
}

const SIDEWALK = 5;

function roads(pen: Pen, { streets, avenues, height }: Neighborhood): void {
  for (const { x, y, width, height: rows } of streets) pen(x, y, width, rows, "concrete");
  for (const { x, y, width, height: rows } of avenues) pen(x, y + 5, width, rows - 9, "concrete");
  for (const { x, y, width, height: rows } of streets) {
    pen(x, y, width, 1, "concreteShade");
    pen(x, y + rows - 1, width, 1, "concreteShade");
    pen(x, y + SIDEWALK, width, rows - SIDEWALK * 2, "roadDark");
  }
  for (const { x, y, width, height: rows } of avenues) pen(x + SIDEWALK, y + 5, width - SIDEWALK * 2, rows - 9, "roadDark");
  // the lines: dashes along each road, crossings where the streets meet the avenues
  for (const { y, width, height: rows } of streets) for (let k = 34; k < width - 34; k += 12) pen(k, y + rows / 2 - 1, 6, 1, "paper");
  for (const { x, width } of avenues) for (let k = 12; k < height - 10; k += 12) if (!streets.some((street) => k + 6 > street.y && k < street.y + street.height)) pen(x + width / 2 - 1, k, 1, 6, "paper");
  for (const [i, { x, width }] of avenues.entries()) for (const { y, height: rows } of streets) for (let k = SIDEWALK + 1; k < rows - SIDEWALK; k += 4) pen(i === 0 ? x + width + 1 : x - 6, y + k, 5, 2, "paper");
}

/** From a door to its sidewalk. */
function path(pen: Pen, x: number, y: number, { streets }: Neighborhood): void {
  const street = streets.find((each) => each.y > y)!;
  pen(x - 5, y + 40, 10, street.y - y - 40, "concrete");
  for (let row = y + 43; row < street.y; row += 3) pen(x - 5, row, 10, 1, "concreteShade");
}

/** A round tree from above, its light on the top left. */
function drawTree(pen: Pen, { x, y, width, height }: Area, i: number): void {
  const isIpe = i % 4 === 2;
  const [leaf, light] = isIpe ? (["ipePink", "ipePinkLight"] as const) : (["grove", "treeLight"] as const);
  pen(x + 2, y + height - 1, width, 2, "hillMidDark");
  pen(x + 2, y, width - 4, height, leaf);
  pen(x + 1, y + 1, width - 2, height - 2, leaf);
  pen(x, y + 3, width, height - 6, leaf);
  pen(x + 3, y + 1, 4, 2, light);
  pen(x + 1, y + 3, 3, 3, light);
  pen(x + 7, y + 5, 2, 1, light);
}

/** A park where a street has no more projects yet: a pond, a capybara by it, flowers, a bench. */
function drawPark(pen: Pen, park: Area, i: number): void {
  const pond = pondOf(park);
  pen(pond.x + 2, pond.y, pond.width - 4, pond.height, "stone");
  pen(pond.x, pond.y + 2, pond.width, pond.height - 4, "stone");
  pen(pond.x + 3, pond.y + 1, pond.width - 6, pond.height - 2, "lake");
  pen(pond.x + 1, pond.y + 3, pond.width - 2, pond.height - 6, "lake");
  for (const [dx, dy, width] of [[6, 4, 6], [18, 8, 5], [9, 12, 7]] as const) pen(pond.x + dx, pond.y + dy, width, 1, "lakeLight");
  pen(pond.x + 20, pond.y + 4, 4, 2, "tree");
  pen(pond.x + 21, pond.y + 3, 1, 1, "ipePink");
  if (i % 2 === 0) {
    const [x, y] = [pond.x + 9, pond.y + 7];
    pen(x, y, 9, 4, "capybara");
    pen(x + 8, y - 2, 4, 4, "capybara");
    pen(x + 11, y, 1, 1, "capybaraDark");
    pen(x + 9, y - 3, 1, 1, "capybaraDark");
  }
  for (let k = 0; k < 9; k++) pen(park.x + 2 + k * 5, park.y + 4 + Math.floor(jitter(k + i) * 6), 2, 2, (["ipePink", "sun", "white"] as const)[k % 3]);
}

/** The gateway he came in by, at the left end of the first street. */
function gate(pen: Pen, { streets: [first] }: Neighborhood): void {
  for (const y of [first.y - 3, first.y + first.height - 4]) {
    pen(0, y, 7, 8, "brick");
    pen(0, y, 7, 2, "brickDark");
    pen(1, y - 3, 5, 3, "glassYellow");
    pen(0, y - 4, 7, 1, "ink");
  }
}
