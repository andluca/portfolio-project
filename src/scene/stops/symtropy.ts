import type { PaletteColor } from "../draw-op";
import type { Interior } from "../interior";
import type { Pen } from "../places/kit";
import { defineBuilding, type Door } from "./building";

/**
 * Symtropy, a software factory with no office (issue 010, 2026-12-24). André: the idea is the
 * foundation, the basis of his generalist profile. So its more than ten projects are ten stones in
 * the soil, no two alike, holding up a building that's still going up, crane and all. Until he
 * reaches it the stones are bare concrete; then each lights up in its color. Inside, the workshop:
 * the architect's blueprint and drafting table, and the ten projects on the belt and the shelf.
 */

type Project = { color: PaletteColor; shade: PaletteColor; mark: readonly string[] };

/** Ten projects, no two alike: a color and an abstract mark each (no client is named). */
export const PROJECTS: readonly Project[] = [
  { color: "redOrange", shade: "redOrangeDeep", mark: ["#...#", ".#.#.", "..#..", ".#.#.", "#...#"] },
  { color: "glassGreen", shade: "signGreen", mark: ["....#", "..#.#", "#.#.#", "#.#.#", "#.#.#"] },
  { color: "churchTrim", shade: "window", mark: ["#####", "#...#", "#####", "#...#", "#####"] },
  { color: "glassYellow", shade: "orange", mark: ["..#..", ".###.", "#####", ".###.", "..#.."] },
  { color: "glassPurple", shade: "window", mark: [".###.", "#...#", "#.#.#", "#...#", ".###."] },
  { color: "ipePink", shade: "red", mark: ["##.##", "##.##", ".....", "##.##", "##.##"] },
  { color: "lake", shade: "churchTrim", mark: ["#....", "##...", "###..", "##...", "#...."] },
  { color: "orange", shade: "roof", mark: ["#####", ".....", "###..", ".....", "####."] },
  { color: "red", shade: "brickDark", mark: [".#.#.", "#####", ".#.#.", "#####", ".#.#."] },
  { color: "treeLight", shade: "tree", mark: ["..#..", "..#..", "#####", "..#..", "..#.."] },
];

/** One project: its block, lit in its color or still bare concrete, its mark in the middle. */
function project(pen: Pen, x: number, y: number, width: number, height: number, { color, shade, mark }: Project, isLit = true): void {
  const side = isLit ? shade : "basicoConcreteShade";
  pen(x, y, width, height, isLit ? color : "basicoConcrete");
  pen(x, y + height - 1, width, 1, side);
  pen(x + width - 1, y, 1, height, side);
  const [left, top] = [x + Math.floor((width - 6) / 2), y + Math.floor((height - 6) / 2)];
  mark.forEach((row, dy) => [...row].forEach((char, dx) => char === "#" && pen(left + dx, top + dy, 1, 1, isLit ? "white" : "concreteShade")));
}

/** The stones: two courses of five, laid like bricks, under the footing. */
const COURSES = [
  { top: 6, width: 18 },
  { top: 19, width: 16 },
] as const;
const PER_COURSE = 5;
const STONE_ROWS = 12;

function foundation(pen: Pen, cx: number, ground: number, isLit: boolean): void {
  pen(cx - 47, ground + 2, 94, 4, "concrete");
  pen(cx - 47, ground + 5, 94, 1, "concreteShade");
  COURSES.forEach(({ top, width }, course) => {
    for (let k = 0; k < PER_COURSE; k++) {
      project(pen, cx - (width * PER_COURSE) / 2 + k * width, ground + top, width - 1, STONE_ROWS, PROJECTS[course * PER_COURSE + k], isLit);
    }
  });
}

const DOOR: Door = { width: 12, height: 12, frame: "roadDark", opens: "slide", leaf: "towerWindow", shine: "skyLow", mullion: "roadDark" };

function windows(pen: Pen, x: number, y: number, count: number, isLit: boolean): void {
  for (let k = 0; k < count; k++) {
    pen(x + k * 7, y, 5, 5, isLit ? "amber" : "towerWindow");
    pen(x + k * 7, y, 5, 1, isLit ? "glassYellow" : "skyLow");
  }
}

/** A tower crane: its lattice mast, its arm and counterweight, a wall panel on its hook. */
function crane(pen: Pen, x: number, base: number): void {
  const mast = 52;
  for (let row = 1; row <= mast; row++) {
    pen(x, base - row, 1, 1, "glassYellow");
    pen(x + 3, base - row, 1, 1, "glassYellow");
    if (row % 4 < 2) pen(x + 1 + (row % 2), base - row, 1, 1, "orange");
  }
  pen(x - 40, base - mast - 2, 54, 2, "glassYellow");
  for (let k = -40; k < 14; k += 4) pen(x + k, base - mast - 2, 1, 2, "orange");
  pen(x, base - mast - 6, 4, 4, "glassYellow");
  pen(x + 8, base - mast, 6, 4, "roadDark");
}

function facade(pen: Pen, cx: number, base: number, isLit: boolean): void {
  // two floors done
  pen(cx - 34, base - 32, 68, 32, "slab");
  pen(cx + 32, base - 32, 2, 32, "concreteShade");
  windows(pen, cx - 31, base - 28, 9, isLit);
  windows(pen, cx - 31, base - 13, 3, isLit);
  windows(pen, cx + 11, base - 13, 3, isLit);
  pen(cx - 36, base - 18, 72, 2, "concrete");
  pen(cx - 36, base - 34, 72, 2, "concrete");
  pen(cx - 36, base - 33, 72, 1, "concreteShade");
  pen(cx - 38, base - 1, 76, 1, "concreteShade");
  // the third still columns, their rebar showing, half of its slab laid
  for (const dx of [-34, -17, 0, 16, 32]) {
    pen(cx + dx, base - 46, 2, 12, "concrete");
    pen(cx + dx, base - 49, 1, 3, "roof");
  }
  pen(cx - 36, base - 47, 40, 2, "concrete");
  crane(pen, cx + 40, base);
  // the next panel of its wall, on the hook
  pen(cx + 16, base - 52, 1, 6, "ink");
  pen(cx + 10, base - 46, 13, 9, "slab");
  pen(cx + 10, base - 38, 13, 1, "concreteShade");
  windows(pen, cx + 14, base - 44, 1, isLit);
}

// ---- inside: the workshop ----

/** The architect's blueprint: a system drawn as boxes and the lines between them. */
function blueprint(pen: Pen, x: number, y: number): void {
  pen(x, y, 62, 36, "wood");
  pen(x + 1, y + 1, 60, 34, "churchTrim");
  for (let k = 5; k < 60; k += 6) pen(x + k, y + 1, 1, 34, "lake");
  for (let k = 5; k < 34; k += 6) pen(x + 1, y + k, 60, 1, "lake");
  for (const [dx, dy, width, height] of [[6, 13, 11, 9], [26, 5, 12, 8], [26, 21, 12, 8], [46, 13, 11, 9]] as const) {
    pen(x + dx, y + dy, width, height, "white");
    pen(x + dx + 1, y + dy + 1, width - 2, height - 2, "churchTrim");
  }
  for (const [dx, dy, width, height] of [[17, 17, 5, 1], [21, 9, 1, 17], [21, 9, 5, 1], [21, 25, 5, 1], [38, 9, 4, 1], [38, 25, 4, 1], [41, 9, 1, 17], [42, 17, 4, 1]] as const) {
    pen(x + dx, y + dy, width, height, "white");
  }
}

function draftingTable(pen: Pen, x: number, stand: number): void {
  pen(x, stand - 14, 34, 2, "woodLight");
  pen(x, stand - 12, 34, 1, "wood");
  pen(x + 3, stand - 11, 2, 11, "wood");
  pen(x + 29, stand - 11, 2, 11, "wood");
  pen(x + 6, stand - 15, 18, 1, "lake");
  pen(x + 26, stand - 16, 3, 2, "glassYellow");
}

const interior: Interior = {
  room: { width: 200, height: 84, wall: "paper", dado: "concrete", floor: "lightGray", floorSpeck: "road" },
  kind: "workshop",
  furniture: [92, 118, 144, 170],
  andreAt: 64,
  dress(pen, { stand }) {
    blueprint(pen, 12, 11);
    draftingTable(pen, 20, stand);
    // five projects on the belt, the other five done, on the shelf
    pen(98, 32, 94, 2, "wood");
    pen(98, 34, 94, 1, "woodLight");
    for (let k = 0; k < PER_COURSE; k++) {
      project(pen, 96 + k * 20, stand - 24, 15, 15, PROJECTS[k]);
      project(pen, 101 + k * 19, 19, 13, 13, PROJECTS[k + PER_COURSE]);
    }
  },
};

export const symtropy = defineBuilding({ facade, door: DOOR, below: foundation, interior });
