import type { PaletteColor } from "../draw-op";
import type { Interior } from "../interior";
import { imperialPalm, type Pen } from "../places/kit";
import { defineBuilding, type Door } from "./building";

/**
 * Unicamp, drawn after André's photos (issue 010, 2026-12-23): the UNICAMP plate on its flowerbed,
 * and behind it the Ciclo Básico 1, two wings of brick and concrete slabs opening in a V around the
 * passage to the campus, which is the way in. Reached, the galleries and the lamps under the slabs
 * light up, as they do at night. Inside, one of its lecture halls.
 */

const HALF = 41;
/** The passage between the wings: the campus trees seen through it, the sky over them. */
const DOOR: Door = { width: 14, height: 13, frame: "basicoConcreteShade", opens: "slide", leaf: "grove", shine: "skyLow" };

/** The wings' courses from the ground up: each one's height by the passage and at the far end. */
const COURSES = [
  { name: "brick", near: 13, far: 17 },
  { name: "slab", near: 3, far: 5 },
  { name: "parapet", near: 6, far: 9 },
  { name: "gallery", near: 4, far: 7 },
  { name: "slab", near: 3, far: 5 },
  { name: "parapet", near: 3, far: 5 },
] as const;

/** One column of a wing, `share` of the way from the passage (0) to its far end (1). */
function wingColumn(pen: Pen, x: number, base: number, share: number, column: number, isLit: boolean): void {
  let bottom = base;
  for (const { name, near, far } of COURSES) {
    const height = Math.round(near + (far - near) * share);
    const top = bottom - height;
    if (name === "brick") {
      pen(x, top, 1, height, column % 11 === 0 ? "concrete" : "basicoBrick");
      if (column % 11 !== 0) for (let y = top + 2 + (column % 4 < 2 ? 0 : 2); y < bottom - 1; y += 4) pen(x, y, 1, 1, "basicoBrickDark");
      // the lamps under the slab, washing the top of the wall
      if (isLit) pen(x, top, 1, 1, "glassYellow");
      if (isLit && column % 11 !== 0) pen(x, top + 1, 1, 1, "amber");
    } else if (name === "slab") {
      pen(x, top, 1, height, "slab");
      pen(x, bottom - 1, 1, 1, "concreteShade");
    } else if (name === "parapet") {
      pen(x, top, 1, height, "basicoConcrete");
      pen(x, top, 1, 1, "basicoConcreteShade");
    } else {
      pen(x, top, 1, height, isLit ? "amber" : "window");
      if (column % 8 === 0) pen(x, top, 1, height, "basicoConcrete");
    }
    bottom = top;
  }
}

function facade(pen: Pen, cx: number, base: number, isLit: boolean): void {
  const passage = DOOR.width / 2 + 1;
  for (let column = 0; column < HALF - passage; column++) {
    const share = column / (HALF - passage - 1);
    wingColumn(pen, cx + passage + column, base, share, column, isLit);
    wingColumn(pen, cx - passage - 1 - column, base, share, column, isLit);
  }
  // over the passage: the bridge between the wings, its dark sign, the slab behind
  pen(cx - passage, base - 32, passage * 2, 3, "basicoConcreteShade");
  pen(cx - passage, base - 29, passage * 2, 5, "slab");
  pen(cx - passage, base - 24, passage * 2, 10, "basicoConcrete");
  pen(cx - passage, base - 24, passage * 2, 1, "basicoConcreteShade");
  pen(cx - 6, base - 17, 12, 2, "ink");
  for (const dx of [-5, -2, 1, 4]) pen(cx + dx, base - 17, 1, 1, isLit ? "glassYellow" : "white");
  pen(cx - HALF, base - 1, HALF - passage, 1, "concreteShade");
  pen(cx + passage, base - 1, HALF - passage, 1, "concreteShade");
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
  for (const [dx, height] of [[-33, 48], [-17, 41], [15, 41], [31, 48]] as const) {
    imperialPalm(pen, cx + dx, height, base);
    bush(pen, cx + dx, base);
  }
  plate(pen, cx - 72, base);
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
