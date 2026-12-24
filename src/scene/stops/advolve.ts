import type { PaletteColor } from "../draw-op";
import type { Interior } from "../interior";
import { imperialPalm, type Pen } from "../places/kit";
import { defineBuilding, type Door } from "./building";

/**
 * Advolve, drawn after the building its office was in (issue 010, 2026-12-24): a white frame with
 * balconies that don't line up, each floor's underside in its own color, beside a tall block of
 * mirrored glass, both raised over an open entrance with a garden. Reached, its floors light up.
 * Inside, the startup's floor: a painted wall, the sprint board, the seniors' desks, and the screen
 * of the creatives' machine he built templates for.
 */

const LEFT = -44;
/** Where the white frame ends and the glass begins. */
const JOINT = -8;
const RIGHT = 38;
const HEIGHT = 72;
/** The open floor they stand over. */
const OPEN_ROWS = 15;
const DOOR: Door = { width: 14, height: 12, frame: "roadDark", opens: "slide", leaf: "towerWindow", shine: "skyLow", mullion: "roadDark" };

/** The balconies' undersides, from the top floor down. */
const FLOOR_COLORS: readonly PaletteColor[] = ["glassGreen", "churchTrim", "glassYellow", "redOrange", "churchTrim", "glassYellow", "redOrange"];
const FLOOR_ROWS = 7;

/** A balcony: its white front, the shade line on it, its colored underside. */
function balcony(pen: Pen, x: number, y: number, width: number, color: PaletteColor): void {
  pen(x, y, width, 3, "offWhite");
  pen(x, y, width, 1, "white");
  pen(x, y + 3, width, 2, color);
}

function balconies(pen: Pen, cx: number, base: number, isLit: boolean): void {
  const x = cx + LEFT;
  const width = JOINT - LEFT;
  const top = base - HEIGHT;
  // the recess behind them, its windows
  pen(x, top, width, HEIGHT - OPEN_ROWS, "ink");
  for (let y = top + 9; y < base - OPEN_ROWS - 2; y += FLOOR_ROWS) for (let k = 6; k < width - 6; k += 5) pen(x + k, y, 3, 4, isLit ? "amber" : "window");
  // a long one and a short one on each floor, trading sides, the short one half a floor lower
  FLOOR_COLORS.forEach((color, floor) => {
    const y = top + 8 + floor * FLOOR_ROWS;
    const isOdd = floor % 2 === 1;
    balcony(pen, isOdd ? x + 25 : x + 4, y + 3, 7, color);
    balcony(pen, isOdd ? x + 4 : x + 13, y, 19, color);
  });
  // the white frame around them, open to the sky at the top
  pen(x + 4, top + 3, width - 8, 4, "skyLow");
  for (let k = 7; k < width - 4; k += 4) pen(x + k, top + 3, 1, 4, "offWhite");
  pen(x, top, width, 3, "offWhite");
  for (const post of [x, x + width - 5]) {
    pen(post, top, 4, HEIGHT, "offWhite");
    pen(post + 4, top + 3, 1, HEIGHT - 3, "lightGray");
  }
}

function glass(pen: Pen, cx: number, base: number, isLit: boolean): void {
  const x = cx + JOINT;
  const width = RIGHT - JOINT;
  const top = base - HEIGHT + 2;
  const bottom = base - OPEN_ROWS;
  pen(x, top, width, bottom - top, "towerWindow");
  // the sky on it, a band of light across, and the city mirrored low on its right
  pen(x, top, width, 19, "skyMiddle");
  for (let k = 0; k < 34; k++) pen(x + width - 8 - k, top + 3 + k, 8, 1, "skyLow");
  for (const [dx, across, height] of [[22, 9, 20], [31, 7, 27], [38, 8, 16], [16, 6, 11]] as const) pen(x + dx, bottom - height, across, height, "slabBand");
  // floors lit behind it
  if (isLit) for (let row = 0; row < 9; row++) for (let pane = 0; pane < 9; pane++) if ((row * 5 + pane * 3) % 7 < 2) pen(x + 1 + pane * 5, top + 1 + row * 6, 4, 5, (row + pane) % 3 ? "amber" : "glassYellow");
  // the curtain wall's grid
  for (let k = 0; k <= width; k += 5) pen(x + Math.min(k, width - 1), top, 1, bottom - top, "hazeShade");
  for (let y = top; y < bottom; y += 6) pen(x, y, width, 1, "hazeShade");
  pen(x, top, 1, bottom - top, "slabBand");
}

function facade(pen: Pen, cx: number, base: number, isLit: boolean): void {
  // the open floor: its shade, its lamps, the lobby behind, its columns
  pen(cx + LEFT + 5, base - OPEN_ROWS, RIGHT - LEFT - 5, OPEN_ROWS, "slabBand");
  pen(cx + LEFT + 5, base - OPEN_ROWS + 5, RIGHT - LEFT - 8, OPEN_ROWS - 6, "towerWindow");
  for (let k = LEFT + 10; k < RIGHT - 2; k += 8) pen(cx + k, base - OPEN_ROWS + 5, 1, OPEN_ROWS - 6, "slabBand");
  for (let k = LEFT + 9; k < RIGHT - 4; k += 9) pen(cx + k, base - OPEN_ROWS + 1, 4, 1, isLit ? "glassYellow" : "lightGray");
  pen(cx + LEFT, base - 1, RIGHT - LEFT, 1, "concrete");
  balconies(pen, cx, base, isLit);
  glass(pen, cx, base, isLit);
  for (const post of [12, RIGHT - 4]) {
    pen(cx + post, base - OPEN_ROWS, 4, OPEN_ROWS, "offWhite");
    pen(cx + post + 3, base - OPEN_ROWS, 1, OPEN_ROWS, "lightGray");
  }
}

/** Its wordmark on the sign, the a an arrow (spec §3.6: a real sign, the stop's name only). */
const WORDMARK = [
  "...........##.............##............",
  "...........##.............##............",
  "######..#####.##..##.####.##.##..##.####",
  "...###.##..##.##..##.#..#.##.##..##.#..#",
  "..####.##..##..#..#.##..##.#..#..#.#####",
  ".##.##.##..##..####..#..#.##..####..#...",
  "##..##..#####...##...####.##...##...####",
] as const;

function sign(pen: Pen, x: number, base: number): void {
  for (const post of [x + 6, x + 37]) pen(post, base - 5, 2, 5, "roadDark");
  pen(x, base - 17, 46, 13, "paper");
  pen(x, base - 17, 46, 1, "white");
  pen(x, base - 5, 46, 1, "concreteShade");
  WORDMARK.forEach((row, dy) => [...row].forEach((char, dx) => char === "#" && pen(x + 3 + dx, base - 14 + dy, 1, 1, "ink")));
}

/** A garden bush in pink flower. */
function flowers(pen: Pen, x: number, width: number, base: number): void {
  pen(x, base - 4, width, 4, "tree");
  pen(x + 1, base - 5, width - 2, 1, "tree");
  for (let k = 1; k < width - 1; k += 2) pen(x + k, base - 5 + ((k * 5) % 4), 1, 1, k % 3 ? "ipePink" : "ipePinkLight");
}

function front(pen: Pen, cx: number, base: number): void {
  imperialPalm(pen, cx - 51, 34, base);
  flowers(pen, cx - 57, 40, base);
  sign(pen, cx + 11, base);
  flowers(pen, cx + 9, 50, base);
}

// ---- inside: the startup's floor ----

/** The painted wall: brush strokes crossing over orange and blue, and the arrow of its wordmark, going up. */
function mural(pen: Pen, x: number, y: number): void {
  const [width, height] = [58, 32];
  pen(x, y, width, height, "orange");
  // the blue, brushed in on a slant
  for (let row = 0; row < height; row++) pen(x + 38 - Math.floor(row / 2) + (row % 5 === 0 ? 2 : 0), y + row, width - 38 + Math.floor(row / 2) - (row % 5 === 0 ? 2 : 0), 1, "lake");
  const stroke = (fromX: number, fromY: number, dx: number, dy: number, length: number, color: PaletteColor) => {
    for (let k = 0; k < length; k++) {
      const [px, py] = [Math.round(fromX + dx * k), Math.round(fromY + dy * k)];
      if (px >= 0 && px + 2 <= width && py >= 0 && py < height) pen(x + px, y + py, 2, 1, color);
    }
  };
  stroke(0, 24, 1, -0.45, 40, "redOrange");
  stroke(3, 2, 0.6, 1, 32, "redOrange");
  stroke(30, 31, 1, -0.5, 30, "lakeLight");
  stroke(42, 0, 0.45, 1, 32, "lakeLight");
  // the arrow
  for (let k = 0; k < 17; k++) pen(x + 17 + k, y + 24 - k, 5, 2, "paper");
  pen(x + 20, y + 6, 20, 5, "paper");
  pen(x + 35, y + 6, 5, 19, "paper");
}

/** The sprint board: to do, doing, done, in sticky notes. */
function sprintBoard(pen: Pen, x: number, y: number): void {
  pen(x, y, 38, 28, "roadDark");
  pen(x + 1, y + 1, 36, 26, "white");
  for (const column of [0, 1, 2]) {
    pen(x + 3 + column * 12, y + 3, 9, 1, "slabBand");
    if (column) pen(x + 1 + column * 12, y + 2, 1, 24, "lightGray");
  }
  const notes = [[0, 0, "glassYellow"], [0, 1, "ipePink"], [0, 2, "lakeLight"], [1, 0, "orange"], [1, 1, "glassGreen"], [2, 0, "glassGreen"], [2, 1, "glassYellow"], [2, 2, "ipePink"], [2, 3, "lakeLight"]] as const;
  for (const [column, row, color] of notes) pen(x + 3 + column * 12 + ((row * 3) % 5), y + 6 + row * 5, 4, 4, color);
}

/** The creatives' machine on the big screen: a wall of ads made from its templates. */
function creatives(pen: Pen, x: number, y: number): void {
  pen(x, y, 72, 34, "ink");
  pen(x + 1, y + 1, 70, 32, "window");
  pen(x + 1, y + 1, 12, 32, "ink");
  for (const [row, color] of (["redOrange", "lightGray", "lightGray", "lightGray"] as const).entries()) pen(x + 3, y + 4 + row * 5, 7, 2, color);
  const ads = [["ipePink", "white"], ["glassYellow", "ink"], ["lake", "white"], ["glassGreen", "ink"], ["redOrange", "white"], ["glassPurple", "white"], ["paper", "ink"], ["orange", "ink"]] as const;
  ads.forEach(([color, mark], i) => {
    const [left, top] = [x + 16 + (i % 4) * 13, y + 4 + Math.floor(i / 4) * 14];
    pen(left, top, 11, 12, color);
    // each template its own layout: a picture, a headline, a button
    const parts = [
      [[2, 2, 7, 4], [2, 8, 5, 1]],
      [[2, 2, 4, 1], [2, 4, 6, 1], [3, 8, 5, 2]],
      [[4, 2, 3, 3], [2, 7, 7, 1], [3, 9, 5, 1]],
    ][i % 3];
    for (const [dx, dy, width, height] of parts) pen(left + dx, top + dy, width, height, mark);
  });
}

/** A beanbag: round, its seat pressed in. */
function beanbag(pen: Pen, x: number, stand: number, color: PaletteColor, shade: PaletteColor): void {
  const rows = [[5, 5], [3, 9], [2, 11], [1, 13], [0, 15], [0, 15], [0, 15], [1, 13]] as const;
  rows.forEach(([left, width], row) => pen(x + left, stand - rows.length + row, width, 1, color));
  pen(x + 4, stand - 6, 7, 1, shade);
  pen(x + 1, stand - 1, 13, 1, shade);
}

const interior: Interior = {
  room: { width: 200, height: 84, wall: "offWhite", dado: "offWhite", floor: "concrete", floorSpeck: "concreteShade" },
  kind: "office",
  furniture: [92, 118, 144, 170],
  andreAt: 62,
  dress(pen, { stand }) {
    mural(pen, 6, 11);
    sprintBoard(pen, 72, 12);
    creatives(pen, 120, 9);
    beanbag(pen, 12, stand, "redOrange", "redOrangeDeep");
    beanbag(pen, 34, stand, "glassYellow", "orange");
  },
};

export const advolve = defineBuilding({ facade, door: DOOR, front, interior });
