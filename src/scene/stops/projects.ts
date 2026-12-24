import type { PaletteColor } from "../draw-op";
import { bigTree, type Pen } from "../places/kit";
import { defineBuilding } from "./building";

/**
 * The projects' neighborhood, seen down its street (spec §3.8, André 2026-12-24): houses on both
 * sides running away to an observatory at the end, two more facing us at each corner, party flags
 * across. He walks up the street and away. It doesn't count the projects, so it never changes when
 * one is added. Reached, its windows and lamps light up.
 */

/** Where the street's lines meet, in rows above the ground line, and how far apart the houses stand at the front. */
const VANISH = 18;
const NEAR = 27;
const ROAD = 20;
/** How much of its front size something has, `up` rows into the street. */
const scaleAt = (up: number) => 1 - up / VANISH;

type Terrace = { until: number; height: number; wall: PaletteColor; roof: PaletteColor };
/** The houses along each side, from the front: how far away each ends (as a scale), and its height at the front. */
const LEFT: readonly Terrace[] = [
  { until: 0.72, height: 30, wall: "wallPink", roof: "ipePink" },
  { until: 0.52, height: 25, wall: "wallBlue", roof: "churchTrim" },
  { until: 0.37, height: 33, wall: "wallYellow", roof: "roof" },
  { until: 0.2, height: 27, wall: "offWhite", roof: "emeraldDeep" },
];
const RIGHT: readonly Terrace[] = [
  { until: 0.72, height: 32, wall: "locomotiveRed", roof: "brickDark" },
  { until: 0.52, height: 26, wall: "paper", roof: "orange" },
  { until: 0.37, height: 30, wall: "tealLight", roof: "tealDeep" },
  { until: 0.2, height: 28, wall: "wallPink", roof: "glassPurple" },
];

/** One side of the street, column by column from the corner to the far end. */
function side(pen: Pen, cx: number, base: number, terraces: readonly Terrace[], to: -1 | 1, isLit: boolean): void {
  let from = 1;
  for (const { until, height, wall, roof } of terraces) {
    const [near, far] = [Math.round(NEAR * from), Math.round(NEAR * until)];
    for (let column = near; column > far; column--) {
      const scale = column / NEAR;
      const x = to === 1 ? cx + column - 1 : cx - column;
      const foot = base - Math.round(VANISH * (1 - scale));
      const top = foot - Math.round(height * scale);
      const thick = Math.max(1, Math.round(3 * scale));
      pen(x, top, 1, foot - top, wall);
      pen(x, top - thick, 1, thick + 1, roof);
      const k = near - column;
      const middle = Math.floor((near - far) / 2);
      const rows = Math.max(2, Math.round(6 * scale));
      // a window, and past it a door, thin as they turn away from us
      if (k === middle - 1 || (k === middle && near - far > 5)) pen(x, top + Math.round(6 * scale), 1, rows, isLit ? "amber" : "window");
      if (near - far > 4 && k === near - far - 2) pen(x, foot - Math.round(11 * scale), 1, Math.round(11 * scale), "wood");
      if (k === 0 && from < 1) pen(x, top, 1, foot - top, "concreteShade");
    }
    from = until;
  }
}

/** The ground between them: the road, its middle line, the sidewalks. */
function street(pen: Pen, cx: number, base: number): void {
  for (let up = 0; up < VANISH - 2; up++) {
    const scale = scaleAt(up);
    const [houses, road] = [Math.round(NEAR * scale), Math.round(ROAD * scale)];
    const y = base - 1 - up;
    pen(cx - houses, y, houses * 2, 1, "concrete");
    pen(cx - road - 1, y, road * 2 + 2, 1, "concreteShade");
    pen(cx - road, y, road * 2, 1, "roadDark");
    if (up % 4 < 2) pen(cx - 1, y, up < 7 ? 2 : 1, 1, "paper");
  }
}

function windowPane(pen: Pen, x: number, y: number, isLit: boolean): void {
  pen(x - 1, y - 1, 6, 7, "white");
  pen(x, y, 4, 5, isLit ? "amber" : "window");
  pen(x, y + 2, 4, 1, "white");
}

/** The shop on the left corner, facing us. */
function shop(pen: Pen, cx: number, base: number, isLit: boolean): void {
  const x = cx - NEAR - 31;
  pen(x, base - 30, 31, 30, "paper");
  pen(x - 1, base - 33, 32, 4, "ipePink");
  pen(x - 1, base - 33, 32, 1, "ipePinkLight");
  for (const dx of [5, 13, 21]) windowPane(pen, x + dx, base - 26, isLit);
  for (let k = 0; k < 31; k += 4) pen(x + k, base - 17, Math.min(4, 31 - k), 4, k % 8 ? "white" : "ipePink");
  pen(x, base - 13, 31, 1, "concreteShade");
  for (const dx of [3, 20]) {
    pen(x + dx, base - 11, 8, 8, "roadDark");
    pen(x + dx + 1, base - 10, 6, 6, isLit ? "ipeYellowLight" : "lake");
    pen(x + dx + 2, base - 7, 1, 3, "redOrange");
    pen(x + dx + 4, base - 6, 2, 2, "glassPurple");
  }
  pen(x + 12, base - 11, 7, 11, "roadDark");
  pen(x + 13, base - 10, 5, 10, "lakeLight");
}

/** The cinema on the right corner, its marquee lit. */
function cinema(pen: Pen, cx: number, base: number, isLit: boolean): void {
  const x = cx + NEAR;
  pen(x, base - 32, 31, 32, "locomotiveRed");
  pen(x, base - 35, 32, 4, "brickDark");
  for (const dx of [6, 14, 22]) windowPane(pen, x + dx, base - 28, isLit);
  pen(x, base - 19, 31, 7, "ink");
  pen(x + 2, base - 18, 27, 4, isLit ? "paper" : "lightGray");
  for (let k = 1; k < 30; k += 3) pen(x + k, base - 13, 2, 1, isLit ? "sun" : "towerShade");
  pen(x + 12, base - 10, 8, 10, "glassYellow");
  pen(x + 13, base - 9, 6, 9, "window");
  for (const [dx, color] of [[4, "lake"], [23, "orange"]] as const) {
    pen(x + dx, base - 10, 5, 7, "glassYellow");
    pen(x + dx + 1, base - 9, 3, 5, color);
  }
}

/** A house facing us, further along the corner's street. */
function house(pen: Pen, x: number, base: number, wall: PaletteColor, roof: PaletteColor, dark: PaletteColor, isLit: boolean): void {
  const [width, height] = [25, 19];
  pen(x, base - height, width, height, wall);
  for (let r = 0; r < 9; r++) pen(x - 2 + r * 1.5, base - height - r, width + 4 - r * 3, 1, r === 0 ? dark : roof);
  windowPane(pen, x + 4, base - 13, isLit);
  windowPane(pen, x + 17, base - 13, isLit);
  pen(x + 10, base - 10, 5, 10, "wood");
  pen(x + 13, base - 5, 1, 1, "glassYellow");
  for (const dx of [2, 16]) {
    pen(x + dx, base - 3, 7, 3, "tree");
    pen(x + dx + 1, base - 4, 2, 1, "ipePink");
    pen(x + dx + 4, base - 4, 1, 1, "sun");
  }
}

/** A street lamp, `up` rows into the street. */
function lamp(pen: Pen, cx: number, base: number, to: -1 | 1, up: number, isLit: boolean): void {
  const scale = scaleAt(up);
  const x = cx + to * Math.round((ROAD + 4) * scale) - (to === 1 ? 1 : 0);
  const height = Math.round(24 * scale);
  pen(x, base - up - height, 1, height, "ink");
  pen(x - to * 2, base - up - height, 3, 1, "ink");
  pen(x - to * 2, base - up - height + 1, 2, scale > 0.6 ? 2 : 1, isLit ? "glassYellow" : "towerShade");
}

/** Party flags from corner to corner. */
function flags(pen: Pen, cx: number, base: number): void {
  const colors: readonly PaletteColor[] = ["glassYellow", "redOrange", "lake", "limeLight", "ipePink"];
  for (let x = -NEAR; x < NEAR; x++) {
    const y = base - 31 + Math.round(5 * (1 - (x / NEAR) ** 2));
    pen(cx + x, y, 1, 1, "ink");
    if ((x + NEAR) % 5 === 1) {
      const color = colors[Math.floor((x + NEAR) / 5) % colors.length];
      pen(cx + x, y + 1, 3, 2, color);
      pen(cx + x, y + 3, 1, 1, color);
      pen(cx + x + 2, y + 3, 1, 1, color);
    }
  }
}

function facade(pen: Pen, cx: number, base: number, isLit: boolean): void {
  // what the street leads to: trees, and the observatory over them
  pen(cx - 9, base - VANISH - 5, 18, 8, "tree");
  pen(cx - 7, base - VANISH - 6, 5, 1, "treeLight");
  for (const [row, half] of [2, 4, 5, 5, 6, 6].entries()) pen(cx - half, base - VANISH - 11 + row, half * 2, 1, "white");
  pen(cx - 6, base - VANISH - 5, 12, 4, "towerGray");
  pen(cx - 1, base - VANISH - 11, 2, 5, "navy");
  street(pen, cx, base);
  side(pen, cx, base, LEFT, -1, isLit);
  side(pen, cx, base, RIGHT, 1, isLit);

  shop(pen, cx, base, isLit);
  cinema(pen, cx, base, isLit);
  house(pen, cx - 88, base, "wallYellow", "roof", "roofDark", isLit);
  house(pen, cx + 63, base, "wallBlue", "churchTrim", "navyLight", isLit);

  for (const [to, up] of [[-1, 11], [1, 11], [-1, 3], [1, 3]] as const) lamp(pen, cx, base, to, up, isLit);
  // a car parked down the street
  const [x, y] = [cx - 13, base - 5];
  pen(x, y - 4, 8, 4, "sun");
  pen(x + 1, y - 7, 6, 3, "sun");
  pen(x + 2, y - 6, 4, 2, "window");
  pen(x, y, 2, 1, "ink");
  pen(x + 6, y, 2, 1, "ink");
  pen(x, y - 3, 1, 1, "white");
  pen(x + 7, y - 3, 1, 1, "white");
  flags(pen, cx, base);
  pen(cx - 90, base - 1, 180 - 0, 1, "concrete");
  pen(cx - ROAD, base - 1, ROAD * 2, 1, "roadDark");
}

function front(pen: Pen, cx: number, base: number): void {
  bigTree(pen, cx - 104, 24, 15, base);
  bigTree(pen, cx + 91, 22, 15, base);
}

export const projects = defineBuilding({ facade, door: "street", front });
