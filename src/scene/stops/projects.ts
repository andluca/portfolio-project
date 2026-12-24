import type { PaletteColor } from "../draw-op";
import type { Pen } from "../places/kit";
import { bigTree } from "../places/kit";
import { defineBuilding } from "./building";

/**
 * The projects' neighborhood, from the street (spec §3.8, André 2026-12-24): a brick gateway he
 * walks in through, and past it the neighborhood climbing its hill, some of its buildings small in
 * the distance: the shop, the observatory, the warehouse, the cinema. It doesn't count the
 * projects, so it never changes when one is added. Reached, its windows and lamps light up.
 */

const PASSAGE = { width: 20, height: 22 };

type Small = { x: number; up: number; width: number; height: number; wall: PaletteColor; roof: PaletteColor; top?: "gable" | "dome" | "awning" | "flat" };

/** From the back of the hill to the front, so the nearer ones cover the farther. */
const HOMES: readonly Small[] = [
  { x: -30, up: 33, width: 15, height: 12, wall: "wallYellow", roof: "roof" },
  { x: -12, up: 38, width: 14, height: 11, wall: "wallBlue", roof: "churchTrim" },
  { x: 4, up: 40, width: 18, height: 12, wall: "towerGray", roof: "white", top: "dome" },
  { x: 25, up: 34, width: 14, height: 11, wall: "wallPink", roof: "glassPurple" },
  { x: -48, up: 19, width: 18, height: 13, wall: "locomotiveRed", roof: "brickDark", top: "flat" },
  { x: -27, up: 20, width: 14, height: 12, wall: "paper", roof: "tealDeep" },
  { x: 14, up: 21, width: 15, height: 12, wall: "wallYellow", roof: "emeraldDeep" },
  { x: 32, up: 18, width: 22, height: 13, wall: "brick", roof: "shedRoof", top: "flat" },
  { x: -64, up: 0, width: 24, height: 17, wall: "paper", roof: "ipePink", top: "awning" },
  { x: -37, up: 0, width: 19, height: 17, wall: "wallBlue", roof: "roof" },
  { x: 19, up: 0, width: 19, height: 17, wall: "offWhite", roof: "orange" },
  { x: 41, up: 0, width: 24, height: 17, wall: "glassPurple", roof: "window", top: "flat" },
];

/** The hill behind the gateway, terrace by terrace. */
const TERRACES = [
  { from: -68, to: 70, up: 17, color: "hillMid" },
  { from: -52, to: 58, up: 33, color: "treeLight" },
  { from: -34, to: 42, up: 39, color: "hillMid" },
] as const;

function home(pen: Pen, cx: number, base: number, { x, up, width, height, wall, roof, top = "gable" }: Small, isLit: boolean): void {
  const left = cx + x;
  const floor = base - up;
  const eaves = floor - height;
  pen(left, eaves, width, height, wall);
  if (top === "gable") {
    const rows = Math.ceil(width / 4);
    for (let r = 0; r < rows; r++) pen(left - 1 + r * 2, eaves - r, width + 2 - r * 4, 1, roof);
  } else if (top === "dome") {
    const radius = width / 2;
    for (let r = 0; r < radius; r++) {
      const half = Math.round(Math.sqrt(radius * radius - r * r));
      pen(left + radius - half, eaves - r, half * 2, 1, r % 4 === 3 ? "lightGray" : roof);
    }
    pen(left + radius - 1, eaves - radius + 1, 3, radius - 1, "navy");
  } else if (top === "awning") {
    pen(left, eaves - 2, width, 3, roof);
    for (let k = 0; k < width; k += 4) pen(left + k, eaves + 1, 2, 3, roof);
    for (let k = 2; k < width; k += 4) pen(left + k, eaves + 1, 2, 3, "white");
  } else {
    pen(left - 1, eaves - 2, width + 2, 3, roof);
  }
  const glass: PaletteColor = isLit ? "amber" : "window";
  const isNear = up === 0;
  for (let k = 3; k + 3 < width; k += 6) pen(left + k, eaves + (isNear ? 6 : 4), 3, isNear ? 4 : 3, glass);
  if (isNear) pen(left + Math.floor(width / 2) - 2, floor - 6, 4, 6, "wood");
}

function facade(pen: Pen, cx: number, base: number, isLit: boolean): void {
  for (const { from, to, up, color } of TERRACES) {
    pen(cx + from + 4, base - up - 2, to - from - 8, 2, color);
    pen(cx + from, base - up, to - from, up, color);
  }
  for (const small of HOMES.filter(({ up }) => up > 0)) home(pen, cx, base, small, isLit);
  for (const [x, up] of [[-13, 21], [6, 22], [-54, 18], [57, 17], [40, 34], [-34, 34]] as const) {
    pen(cx + x, base - up - 5, 6, 5, "tree");
    pen(cx + x + 1, base - up - 6, 4, 1, "treeLight");
  }
  // the street going up between them, through the gateway
  const left = cx - PASSAGE.width / 2;
  pen(left, base - PASSAGE.height, PASSAGE.width, PASSAGE.height, "hillMid");
  for (let row = 0; row < PASSAGE.height; row++) {
    const width = 6 + Math.round((row * 14) / PASSAGE.height);
    pen(cx - width / 2, base - PASSAGE.height + row, width, 1, "roadDark");
    if (row % 5 < 3) pen(cx, base - PASSAGE.height + row, 1, 1, "paper");
  }
  for (const small of HOMES.filter(({ up }) => up === 0)) home(pen, cx, base, small, isLit);

  // the gateway: two brick pillars, a beam with a small roof, lamps hanging from it
  for (const x of [left - 5, left + PASSAGE.width]) {
    pen(x, base - 27, 5, 27, "brick");
    for (let row = 3; row < 27; row += 4) pen(x + (row % 8 === 3 ? 0 : 2), base - 27 + row, 3, 1, "brickDark");
    pen(x - 1, base - 2, 7, 2, "stone");
  }
  pen(left - 7, base - 32, PASSAGE.width + 14, 3, "roof");
  pen(left - 9, base - 30, PASSAGE.width + 18, 3, "roofDark");
  pen(left - 5, base - 27, PASSAGE.width + 10, 3, "woodLight");
  pen(left - 5, base - 25, PASSAGE.width + 10, 1, "wood");
  for (const x of [cx - 6, cx + 4]) {
    pen(x, base - 24, 1, 1, "ink");
    pen(x - 1, base - 23, 3, 3, isLit ? "glassYellow" : "towerShade");
  }
  pen(cx - 68, base - 1, 138, 1, "concrete");
}

function front(pen: Pen, cx: number, base: number): void {
  bigTree(pen, cx + 68, 20, 15, base);
}

export const projects = defineBuilding({ facade, door: { passage: PASSAGE.width }, front });
