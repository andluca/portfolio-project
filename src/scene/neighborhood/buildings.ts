import type { ProjectBuilding } from "@/content/schema";
import { BUILDING } from "@/domain/neighborhood";
import type { PaletteColor } from "../draw-op";
import { jitter, type Pen } from "../places/kit";

/**
 * The buildings a project can have in the neighborhood (spec §3.8), seen from above and a little
 * from the front: the roof on top, the front wall and its door below. Every one fills the same
 * footprint, with its door in the middle, so any of them fits any lot.
 */

const { width: W, height: H } = BUILDING;
const DOOR = { width: 8, height: 11 };
/** Where the roof ends and the front wall begins. */
const EAVES = 25;

type Draw = (pen: Pen, x: number, y: number, seed: number) => void;

/** The shade a building throws on the grass to its right and at its feet. */
function shade(pen: Pen, x: number, y: number): void {
  pen(x + W, y + 8, 3, H - 6, "grove");
  pen(x + 3, y + H, W, 2, "grove");
}

function wall(pen: Pen, x: number, y: number, color: PaletteColor, dark: PaletteColor): void {
  pen(x + 2, y + EAVES, W - 4, H - EAVES, color);
  pen(x + 2, y + EAVES, W - 4, 2, dark);
  pen(x + 2, y + H - 1, W - 4, 1, dark);
}

function door(pen: Pen, x: number, y: number, color: PaletteColor, frame: PaletteColor = "ink"): void {
  const left = x + W / 2 - DOOR.width / 2;
  pen(left - 1, y + H - DOOR.height - 1, DOOR.width + 2, DOOR.height + 1, frame);
  pen(left, y + H - DOOR.height, DOOR.width, DOOR.height, color);
  pen(left + DOOR.width - 2, y + H - 6, 1, 1, "glassYellow");
}

function pane(pen: Pen, x: number, y: number, width: number, height: number, frame: PaletteColor = "white"): void {
  pen(x - 1, y - 1, width + 2, height + 2, frame);
  pen(x, y, width, height, "lake");
  pen(x, y, width, 1, "lakeLight");
  pen(x, y, 1, height, "lakeLight");
}

/** A tiled roof seen from above: the far side in the light, the near side in shade, a ridge between them. */
function gable(pen: Pen, x: number, y: number, light: PaletteColor, dark: PaletteColor): void {
  const ridge = 11;
  pen(x, y, W, ridge, light);
  pen(x, y + ridge, W, EAVES - ridge + 1, dark);
  for (let row = 2; row < EAVES; row += 3) for (let k = (row % 2) * 3; k < W; k += 6) pen(x + k, y + row, 3, 1, row < ridge ? dark : light);
  pen(x, y + ridge, W, 1, "paper");
  pen(x, y + EAVES, W, 1, "ink");
}

/** A flat roof behind its parapet. */
function flat(pen: Pen, x: number, y: number, color: PaletteColor, edge: PaletteColor): void {
  pen(x, y, W, EAVES, edge);
  pen(x + 2, y + 2, W - 4, EAVES - 5, color);
  pen(x, y + EAVES - 1, W, 1, "ink");
}

const HOUSE_COLORS: readonly (readonly [PaletteColor, PaletteColor, PaletteColor])[] = [["roof", "roofDark", "wallYellow"], ["churchTrim", "navyLight", "wallBlue"], ["glassPurple", "window", "paper"], ["tealLight", "tealDeep", "offWhite"], ["orange", "roof", "wallPink"]];

const house: Draw = (pen, x, y, seed) => {
  const [light, dark, front] = HOUSE_COLORS[Math.floor(jitter(seed) * HOUSE_COLORS.length)];
  wall(pen, x, y, front, "concreteShade");
  gable(pen, x, y, light, dark);
  pen(x + 35, y - 2, 6, 9, "brick");
  pen(x + 35, y - 2, 6, 2, "brickDark");
  door(pen, x, y, "wood");
  for (const dx of [7, 34]) {
    pane(pen, x + dx, y + 31, 7, 5);
    pen(x + dx - 1, y + 37, 9, 2, "tree");
    for (const k of [0, 3, 6]) pen(x + dx + k, y + 37, 1, 1, "ipePink");
  }
};

/** A shop: a striped awning over two windows of perfume, a present on the roof. */
const shop: Draw = (pen, x, y) => {
  wall(pen, x, y, "paper", "concreteShade");
  flat(pen, x, y, "wallPink", "ipePink");
  // the present
  pen(x + 17, y + 5, 14, 13, "redOrange");
  pen(x + 17, y + 5, 14, 4, "orange");
  pen(x + 23, y + 5, 2, 13, "white");
  pen(x + 19, y + 2, 4, 3, "white");
  pen(x + 25, y + 2, 4, 3, "white");
  for (let k = 0; k < W; k += 4) pen(x + k, y + EAVES, 4, 5, k % 8 ? "white" : "ipePink");
  pen(x, y + EAVES + 5, W, 1, "concreteShade");
  for (const dx of [5, 31]) {
    pane(pen, x + dx, y + 33, 12, 7, "roadDark");
    for (const [k, color] of (["ipePink", "amber", "glassPurple"] as const).entries()) {
      pen(x + dx + 1 + k * 4, y + 36, 2, 4, color);
      pen(x + dx + 1 + k * 4, y + 35, 1, 1, "white");
    }
  }
  door(pen, x, y, "lakeLight", "roadDark");
};

/** A warehouse: a ribbed metal roof with skylights, a wide roll-up door, crates by it. */
const warehouse: Draw = (pen, x, y) => {
  wall(pen, x, y, "brick", "brickDark");
  pen(x, y, W, EAVES, "shed");
  for (let k = 0; k < W; k += 4) pen(x + k, y, 1, EAVES, "shedRoof");
  pen(x, y + 11, W, 1, "offWhite");
  for (const dx of [7, 21, 35]) for (const dy of [3, 15]) pen(x + dx, y + dy, 7, 5, "lakeLight");
  pen(x, y + EAVES, W, 1, "ink");
  pen(x + 14, y + 28, 20, H - 28, "ink");
  pen(x + 15, y + 29, 18, 4, "lightGray");
  pen(x + 15, y + 31, 18, 1, "shedRoof");
  pen(x + 15, y + 33, 18, H - 33, "window");
  // boxes stacked inside, two outside
  for (const [dx, dy, size] of [[16, 37, 5], [27, 37, 5], [28, 33, 4]] as const) crate(pen, x + dx, y + dy, size);
  crate(pen, x + 36, y + 34, 8);
  crate(pen, x + 38, y + 28, 6);
  pane(pen, x + 5, y + 31, 6, 4);
};

function crate(pen: Pen, x: number, y: number, size: number): void {
  pen(x, y, size, size, "woodLight");
  pen(x, y, size, 1, "bone");
  pen(x, y + size - 1, size, 1, "wood");
  pen(x + Math.floor(size / 2), y + 1, 1, size - 2, "wood");
}

/** An observatory: a white dome open to the stars, the telescope looking out. */
const observatory: Draw = (pen, x, y) => {
  wall(pen, x, y, "towerSteel", "towerShade");
  flat(pen, x, y, "towerGray", "towerSteel");
  const [cx, cy, radius] = [x + W / 2, y + 12, 17];
  for (let row = -radius; row <= radius; row++) {
    const half = Math.round(Math.sqrt(radius * radius - row * row));
    if (row > 12) continue;
    pen(cx - half, cy + row, half * 2, 1, row < 3 ? "white" : "lightGray");
    pen(cx + Math.round(half * 0.45), cy + row, half - Math.round(half * 0.45), 1, row < 3 ? "dome" : "hazeShade");
  }
  // the slit and what it looks at
  pen(cx - 5, cy - radius, 10, 22, "ink");
  pen(cx - 5, cy - radius, 10, 13, "navy");
  for (const [dx, dy] of [[-3, -13], [2, -15], [0, -9], [-2, -6], [3, -10]] as const) pen(cx + dx, cy + dy, 1, 1, "sun");
  pen(cx - 1, cy - 4, 4, 9, "amber");
  pen(cx, cy - 6, 4, 4, "glassYellow");
  pen(cx - 2, cy + 3, 6, 2, "redOrange");
  door(pen, x, y, "churchTrim", "white");
  for (const dx of [6, 34]) pane(pen, x + dx, y + 31, 8, 5);
};

/** A recording studio: a dark roof with a dish, a microphone lit on the front. */
const studio: Draw = (pen, x, y) => {
  wall(pen, x, y, "glassPurple", "window");
  flat(pen, x, y, "window", "roadDark");
  // the dish and the waves it sends
  pen(x + 9, y + 6, 9, 9, "lightGray");
  pen(x + 8, y + 8, 11, 5, "lightGray");
  pen(x + 10, y + 7, 6, 6, "white");
  pen(x + 14, y + 9, 5, 1, "ink");
  for (const [k, height] of [5, 9, 13].entries()) pen(x + 24 + k * 5, y + 12 - Math.ceil(height / 2), 2, height, k === 2 ? "ipePink" : "ipePinkLight");
  door(pen, x, y, "ink", "ipePinkLight");
  // the microphone sign
  pen(x + 6, y + 29, 10, 11, "ink");
  pen(x + 9, y + 30, 4, 5, "amber");
  pen(x + 8, y + 33, 1, 3, "white");
  pen(x + 13, y + 33, 1, 3, "white");
  pen(x + 8, y + 36, 6, 1, "white");
  pen(x + 10, y + 37, 2, 2, "white");
  pane(pen, x + 33, y + 31, 9, 5);
};

/** A venue: a ticket as big as its roof, spotlights at its corners, curtains drawn at the door. */
const venue: Draw = (pen, x, y) => {
  wall(pen, x, y, "navyLight", "navyDeep");
  flat(pen, x, y, "navy", "navyDeep");
  // the ticket, its stub torn along a dotted line, a star on it
  pen(x + 8, y + 5, 32, 13, "sun");
  pen(x + 8, y + 5, 32, 1, "sunCore");
  for (const dx of [6, 38]) pen(x + dx, y + 9, 4, 5, "navy");
  for (let k = 0; k < 13; k += 3) pen(x + 30, y + 6 + k, 1, 1, "redOrange");
  for (const [dx, dy, width] of [[18, 7, 2], [17, 9, 4], [15, 10, 8], [16, 12, 6], [16, 14, 2], [20, 14, 2]] as const) pen(x + dx, y + dy, width, dy === 10 ? 2 : dy === 12 ? 2 : 2, "redOrange");
  for (const dx of [32, 34, 36]) pen(x + dx, y + 8, 1, 7, "ink");
  // the lights
  for (const [dx, color] of [[3, "ipePink"], [43, "limeLight"]] as const) {
    pen(x + dx, y + 3, 3, 3, color);
    pen(x + dx, y + 18, 3, 3, color === "ipePink" ? "lakeLight" : "orange");
  }
  // the front: posters lit from below, a curtain on each side of the way in
  for (const dx of [5, 33]) {
    pen(x + dx, y + 30, 10, 9, "ink");
    pen(x + dx + 1, y + 31, 8, 7, dx === 5 ? "ipePink" : "limeLight");
    pen(x + dx + 3, y + 33, 4, 5, "ink");
    pen(x + dx, y + 40, 10, 1, "sun");
  }
  door(pen, x, y, "ink", "sun");
  pen(x + 20, y + 31, 2, 11, "redOrange");
  pen(x + 26, y + 31, 2, 11, "redOrange");
};

/** A pet's house: a paw on the roof, a bone over the door, the dog out in front. */
const petHouse: Draw = (pen, x, y) => {
  wall(pen, x, y, "wallYellow", "stoneDark");
  gable(pen, x, y, "orange", "roof");
  // the paw
  pen(x + 19, y + 11, 10, 8, "white");
  pen(x + 18, y + 13, 12, 5, "white");
  for (const [dx, dy] of [[14, 8], [19, 4], [25, 4], [30, 8]] as const) pen(x + dx, y + dy, 4, 5, "white");
  // the bone
  pen(x + 19, y + 27, 10, 2, "white");
  for (const dx of [17, 28]) for (const dy of [25, 28]) pen(x + dx, y + dy, 3, 3, "white");
  door(pen, x, y, "wood", "groundDark");
  pane(pen, x + 6, y + 31, 7, 5);
  // the dog, sitting
  const [dogX, dogY] = [x + 34, y + 30];
  pen(dogX + 1, dogY + 4, 6, 8, "woodLight");
  pen(dogX, dogY, 7, 5, "woodLight");
  pen(dogX - 1, dogY, 2, 4, "wood");
  pen(dogX + 6, dogY, 2, 4, "wood");
  pen(dogX + 2, dogY + 2, 1, 1, "ink");
  pen(dogX + 5, dogY + 2, 1, 1, "ink");
  pen(dogX + 3, dogY + 3, 2, 1, "ink");
  pen(dogX + 1, dogY + 5, 6, 1, "redOrange");
  pen(dogX + 2, dogY + 7, 4, 4, "bone");
};

/** A cinema: bulbs around its marquee, posters by the door, and the avocado it's named for on the roof. */
const cinema: Draw = (pen, x, y) => {
  wall(pen, x, y, "locomotiveRed", "brickDark");
  flat(pen, x, y, "brickDark", "locomotiveRed");
  for (const [dx, dy, width, height, color] of [[17, 3, 14, 17, "tree"], [15, 8, 18, 10, "tree"], [18, 5, 12, 14, "limeLight"], [17, 9, 14, 8, "limeLight"], [21, 10, 6, 6, "wood"], [22, 11, 2, 2, "woodLight"]] as const) pen(x + dx, y + dy, width, height, color);
  pen(x + 3, y + EAVES, W - 6, 6, "ink");
  pen(x + 5, y + EAVES + 1, W - 10, 4, "paper");
  for (let k = 3; k < W - 3; k += 4) pen(x + k, y + EAVES + 5, 2, 1, "sun");
  for (const [dx, color] of [[6, "lake"], [34, "orange"]] as const) {
    pen(x + dx, y + 33, 8, 8, "glassYellow");
    pen(x + dx + 1, y + 34, 6, 6, color);
    pen(x + dx + 2, y + 36, 4, 3, "ink");
  }
  door(pen, x, y, "window", "glassYellow");
};

/** A glass lab, a chat bubble on its roof. */
const lab: Draw = (pen, x, y) => {
  wall(pen, x, y, "mint", "emeraldDeep");
  flat(pen, x, y, "emerald", "emeraldDeep");
  pen(x + 13, y + 4, 22, 13, "white");
  pen(x + 12, y + 5, 24, 11, "white");
  pen(x + 16, y + 17, 5, 2, "white");
  pen(x + 16, y + 19, 2, 1, "white");
  for (const dx of [17, 23, 29]) pen(x + dx, y + 9, 3, 3, "ink");
  for (let k = 3; k < W - 4; k += 6) pen(x + k, y + EAVES + 3, 5, 12, k % 12 === 3 ? "mint" : "lakeLight");
  for (let k = 2; k < W - 2; k += 6) pen(x + k, y + EAVES + 2, 1, 14, "emeraldDeep");
  door(pen, x, y, "white", "emeraldDeep");
};

const DRAW: Record<ProjectBuilding, Draw> = { house, shop, warehouse, observatory, studio, venue, petHouse, cinema, lab };

/** A project's building with its footprint's top-left corner at (x, y); `seed` varies the details. */
export function drawBuilding(pen: Pen, kind: ProjectBuilding, x: number, y: number, seed: number): void {
  shade(pen, x, y);
  DRAW[kind](pen, x, y, seed);
}

/** The lot kept for the next project: the ground dug, the first bricks, a striped barrier in front. */
export function drawNextLot(pen: Pen, x: number, y: number): void {
  pen(x, y, W, H, "ground");
  pen(x + 1, y + 1, W - 2, H - 2, "stoneDark");
  pen(x + 5, y + 6, W - 10, H - 16, "stone");
  for (let row = 0; row < 3; row++) for (let k = 0; k < 6 - row * 2; k++) pen(x + 8 + k * 5 + row * 5, y + 26 - row * 4, 4, 3, "brick");
  // the plan on its board, a pile of sand
  pen(x + 30, y + 9, 12, 9, "navyLight");
  pen(x + 32, y + 11, 8, 5, "lakeLight");
  pen(x + 33, y + 12, 6, 3, "navyLight");
  pen(x + 35, y + 18, 2, 4, "wood");
  for (const [row, width] of [4, 8, 12].entries()) pen(x + 12 - width / 2, y + 10 + row * 2, width, 2, "sun");
  for (let k = 0; k < W; k += 6) pen(x + k, y + H - 6, 6, 4, k % 12 ? "white" : "redOrange");
  for (const dx of [2, W / 2 - 1, W - 4]) pen(x + dx, y + H - 2, 2, 2, "roadDark");
}
