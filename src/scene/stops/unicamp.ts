import type { PaletteColor } from "../draw-op";
import type { Interior } from "../interior";
import { imperialPalm, type Pen } from "../places/kit";
import { defineBuilding, type Door } from "./building";

/**
 * Unicamp, drawn after André's photos and plan (issue 010, 2026-12-23): the UNICAMP plate on its
 * flowerbed, and the Ciclo Básico 1 whole: two round buildings side by side, brick below, concrete
 * and white slabs above, seen a little from above so their roofs show the plan (six rooms around a
 * hexagon). The passage where they meet is the way in. Reached, the galleries and the lamps under
 * the slabs light up, as they do at night. Inside, one of its lecture halls.
 */

/** The passage between the two buildings: the campus trees seen through it, the sky over them. */
const DOOR: Door = { width: 14, height: 13, frame: "basicoConcreteShade", opens: "slide", leaf: "grove", shine: "skyLow" };

/** Each round building: its radius, and how far its center is from the passage's. */
const RADIUS = 28;
const CENTER = RADIUS + DOOR.width / 2 + 1;
/** Rows its bands dip in front, and its roof's far rim rises: how much it's seen from above. */
const DIP = 4;
const ROOF = 6;

/** The courses from the ground up, each one's top row at the building's sides (they dip in front). */
const COURSES = [
  { name: "brick", top: 18 },
  { name: "slab", top: 21 },
  { name: "parapet", top: 28 },
  { name: "gallery", top: 34 },
  { name: "slab", top: 37 },
  { name: "parapet", top: 42 },
] as const;
const RIM = 42;
/** Degrees between the posts around the wall: evenly spaced, so they bunch up toward the sides. */
const POST_STEP = 18;

/** One round building, column by column: `u` runs from -1 at its left side to 1 at its right. */
function drum(pen: Pen, center: number, base: number, isLit: boolean): void {
  let post = NaN;
  for (let column = -RADIUS; column < RADIUS; column++) {
    const u = (column + 0.5) / RADIUS;
    const x = center + column;
    const front = Math.sqrt(1 - u * u);
    const dip = Math.round(DIP * front);
    const isSide = Math.abs(u) > 0.88;
    const angle = Math.floor((Math.asin(u) * 180) / Math.PI / POST_STEP);
    const isPost = angle !== post && column > -RADIUS;
    post = angle;

    // the roof: the far rim, the walls between the rooms, the hexagon in the middle
    const rise = Math.round(ROOF * front);
    pen(x, base - RIM - rise, 1, rise + dip, "basicoConcrete");
    pen(x, base - RIM - rise, 1, 1, "basicoConcreteShade");

    let bottom = base;
    for (const { name, top } of COURSES) {
      const y = base - top + dip;
      const height = bottom - y;
      if (name === "brick") {
        pen(x, y, 1, height, isPost ? "concrete" : isSide ? "basicoBrickDark" : "basicoBrick");
        if (!isPost && !isSide) for (let row = y + 3 + (Math.abs(column) % 4 < 2 ? 0 : 2); row < base - 1; row += 4) pen(x, row, 1, 1, "basicoBrickDark");
        // the lamps under the slab, washing the top of the wall
        if (isLit) pen(x, y, 1, 1, "glassYellow");
        if (isLit && !isPost) pen(x, y + 1, 1, 1, "amber");
      } else if (name === "slab") {
        pen(x, y, 1, height, isSide ? "concreteShade" : "slab");
        pen(x, bottom - 1, 1, 1, "concreteShade");
      } else if (name === "parapet") {
        pen(x, y, 1, height, isSide ? "basicoConcreteShade" : "basicoConcrete");
        pen(x, y, 1, 1, isSide ? "basicoConcreteShade" : "castleShade");
      } else {
        pen(x, y, 1, height, isPost ? "basicoConcrete" : isLit ? "amber" : "window");
      }
      bottom = y;
    }
    pen(x, base - 1, 1, 1, "concreteShade");
  }
  roofPlan(pen, center, base - RIM);
}

/** The plan on the roof, flattened by the view: six walls out from a white hexagon. */
function roofPlan(pen: Pen, center: number, middle: number): void {
  for (const degrees of [0, 60, 120, 180, 240, 300]) {
    const [cos, sin] = [Math.cos((degrees * Math.PI) / 180), Math.sin((degrees * Math.PI) / 180)];
    for (let r = 8; r < RADIUS - 2; r++) {
      const y = Math.round(sin * r * ((sin < 0 ? ROOF : DIP) / RADIUS));
      pen(Math.round(center + cos * r), middle + y, 1, 1, "basicoConcreteShade");
    }
  }
  pen(center - 6, middle - 2, 12, 1, "slab");
  pen(center - 8, middle - 1, 16, 2, "slab");
  pen(center - 6, middle + 1, 12, 1, "slab");
  pen(center - 4, middle - 1, 8, 2, "basicoConcreteShade");
}

function facade(pen: Pen, cx: number, base: number, isLit: boolean): void {
  // the bridge between the two, set back: its slab, its concrete, the dark sign over the passage
  const passage = DOOR.width / 2 + 1;
  pen(cx - passage - 4, base - 33, (passage + 4) * 2, 3, "basicoConcreteShade");
  pen(cx - passage - 4, base - 30, (passage + 4) * 2, 5, "slab");
  pen(cx - passage - 4, base - 25, (passage + 4) * 2, 25, "basicoConcrete");
  pen(cx - passage - 4, base - 25, (passage + 4) * 2, 1, "basicoConcreteShade");
  pen(cx - 6, base - 18, 12, 2, "ink");
  for (const dx of [-5, -2, 1, 4]) pen(cx + dx, base - 18, 1, 1, isLit ? "glassYellow" : "white");
  drum(pen, cx - CENTER, base, isLit);
  drum(pen, cx + CENTER, base, isLit);
}

/** A clipped bush in red flower at a palm's foot. */
function bush(pen: Pen, x: number, base: number): void {
  pen(x - 4, base - 4, 9, 4, "grove");
  pen(x - 3, base - 5, 7, 1, "grove");
  for (const [dx, dy] of [[-3, -3], [0, -4], [2, -2], [3, -4], [-1, -1]] as const) pen(x + dx, base + dy, 1, 1, "red");
}

/** The plate's letters: a real sign, and the stop's name is HTML too, on its card and page (spec §3.6). */
const LETTERS: Readonly<Record<string, readonly string[]>> = {
  U: ["#.#", "#.#", "#.#", "#.#", "###"],
  N: ["#..#", "##.#", "#.##", "#..#", "#..#"],
  I: ["#", "#", "#", "#", "#"],
  C: ["###", "#..", "#..", "#..", "###"],
  A: ["###", "#.#", "###", "#.#", "#.#"],
  M: ["#...#", "##.##", "#.#.#", "#...#", "#...#"],
  P: ["###", "#.#", "###", "#..", "#.."],
};
/** The wheel: dark spokes around a hub, three red marks at its foot. */
const WHEEL: Readonly<Record<string, PaletteColor>> = { k: "ink", r: "red" };
const WHEEL_ROWS = ["..kk.kk..", "..kk.kk..", "kk.k.k.kk", "kkk...kkk", ".........", "kkk...kkk", "kk.k.k.kr", "..kk.kk..", "..rk.kr.."];

const PLATE = { width: 45, height: 13, raise: 5 };

function plate(pen: Pen, x: number, base: number): void {
  const top = base - PLATE.raise - PLATE.height;
  for (const post of [x + 9, x + PLATE.width - 12]) pen(post, base - PLATE.raise - 2, 3, PLATE.raise + 2, "castleShade");
  pen(x, top, PLATE.width, PLATE.height, "stone");
  pen(x, top, PLATE.width, 1, "castle");
  pen(x, top + PLATE.height - 1, PLATE.width, 1, "stoneDark");
  WHEEL_ROWS.forEach((row, dy) => [...row].forEach((char, dx) => WHEEL[char] && pen(x + 2 + dx, top + 2 + dy, 1, 1, WHEEL[char])));
  let left = x + 14;
  for (const letter of "UNICAMP") {
    const rows = LETTERS[letter];
    rows.forEach((row, dy) => [...row].forEach((char, dx) => char === "#" && pen(left + dx, top + 4 + dy, 1, 1, "ink")));
    left += rows[0].length + 1;
  }
  // the flowerbed: red soil, long leaves
  pen(x - 2, base - 1, PLATE.width + 4, 1, "ground");
  for (let k = -1; k < PLATE.width + 1; k++) pen(x + k, base - 2 - ((k * 7 + 21) % 4), 1, 2 + ((k * 7 + 21) % 4), k % 3 === 0 ? "grassLight" : "palm");
}

function front(pen: Pen, cx: number, base: number): void {
  // the paving, on through the passage
  pen(cx - DOOR.width / 2, base - 1, DOOR.width, 1, "basicoBrick");
  for (const [dx, height] of [[-20, 47], [18, 47]] as const) {
    imperialPalm(pen, cx + dx, height, base);
    bush(pen, cx + dx, base);
  }
  plate(pen, cx - 97, base);
}

// ---- inside: a lecture hall of the Ciclo Básico ----

/** Two green boards, one over the other, in a cream frame, with its chalk tray. */
function boards(pen: Pen, x: number, y: number): void {
  pen(x, y, 30, 38, "castle");
  pen(x, y, 30, 1, "castleShade");
  pen(x + 2, y + 2, 26, 16, "signGreen");
  pen(x + 2, y + 20, 26, 14, "signGreen");
  pen(x + 1, y + 35, 28, 2, "castleShade");
}

/** Chalked on the boards, as shapes: a binary tree, a curve on its axes, lines of a proof. */
function chalk(pen: Pen, x: number, y: number): void {
  for (const [dx, dy] of [[12, 4], [7, 8], [17, 8], [4, 12], [10, 12], [20, 12]] as const) pen(x + dx, y + dy, 2, 2, "white");
  for (const [dx, dy] of [[10, 6], [15, 6], [6, 10], [9, 10], [19, 10]] as const) pen(x + dx, y + dy, 1, 1, "lightGray");
  pen(x + 37, y + 4, 1, 12, "white");
  pen(x + 37, y + 15, 20, 1, "white");
  for (let k = 0; k < 17; k++) pen(x + 39 + k, y + 14 - Math.round((k * k) / 32), 1, 1, "glassYellow");
  for (const [line, length] of [[0, 18], [1, 13], [2, 20], [3, 9]] as const) pen(x + 71, y + 5 + line * 3, length, 1, line === 3 ? "lightGray" : "white");
  for (const [line, length] of [[0, 14], [1, 19], [2, 11]] as const) pen(x + 5, y + 23 + line * 3, length, 1, "white");
}

/** The curved bench at the front: wood, a glass top, a notebook on it. */
function bench(pen: Pen, x: number, stand: number): void {
  pen(x + 2, stand - 11, 44, 11, "woodLight");
  pen(x, stand - 10, 48, 9, "woodLight");
  for (let k = 5; k < 46; k += 9) pen(x + k, stand - 10, 1, 9, "wood");
  pen(x - 1, stand - 13, 50, 2, "screen");
  pen(x - 1, stand - 13, 50, 1, "screenGlow");
  pen(x + 14, stand - 14, 7, 1, "laptopEdge");
  pen(x + 20, stand - 18, 1, 4, "laptopLid");
  pen(x + 34, stand - 14, 5, 1, "white");
}

const interior: Interior = {
  room: { width: 200, height: 84, wall: "paper", dado: "castle", floor: "concrete", floorSpeck: "concreteShade" },
  kind: "auditorium",
  furniture: [2],
  andreAt: 64,
  dress(pen, { stand }) {
    for (const x of [98, 131, 164]) boards(pen, x, 9);
    chalk(pen, 98, 9);
    bench(pen, 136, stand);
    // the handrail down the aisle, on its brackets
    for (let k = 0; k < 66; k++) {
      const y = 20 + Math.round(k * 0.42);
      pen(6 + k, y, 1, 1, "castleShade");
      if (k % 16 === 8) pen(6 + k, y + 1, 1, 2, "castleShade");
    }
    // the projector, hung from the ceiling
    pen(84, 5, 1, 4, "roadDark");
    pen(80, 9, 9, 3, "lightGray");
    pen(88, 10, 1, 1, "screen");
  },
};

export const unicamp = defineBuilding({ facade, door: DOOR, front, interior });
