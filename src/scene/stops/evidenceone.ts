import type { PaletteColor } from "../draw-op";
import type { Interior } from "../interior";
import { jitter, type Pen } from "../places/kit";
import { defineBuilding, type Door } from "./building";

/**
 * EvidenceOne, André's own product (issue 010, 2026-12-24): its E1 mark as a building. The E is
 * three dark floors on a spine inside a framed block of glass, and the 1 is a green tower that
 * breaks out of the frame and stands on the ground. Beside it, the evidence it answers from: a
 * shelf of books as big as houses. Inside, the product and its results: the archive it started
 * from, the chat it became, a panel with one pixel per user, and the queue's 32 workers.
 */

const LOBBY_ROWS = 14;
/** The framed block over the lobby, from the stop's x. */
const BLOCK = { left: -30, width: 54, height: 62 };
const DOOR: Door = { width: 14, height: 11, frame: "ink", opens: "slide", leaf: "mint", shine: "white", mullion: "emeraldDeep" };

/** Its glass, mint at the top left turning to sky at the bottom right like its site, some panes lit once reached. */
function glass(pen: Pen, left: number, top: number, isLit: boolean): void {
  const pane = 6;
  for (let row = 0; row * pane < BLOCK.height; row++) {
    for (let column = 0; column * pane < BLOCK.width; column++) {
      const blend = row / 10 + column / 9;
      const isOn = isLit && jitter(row * 13 + column * 7) < 0.3;
      const color: PaletteColor = isOn ? "ipeYellowLight" : blend < 0.7 ? "mint" : blend < 1.3 ? "cloud" : "lakeLight";
      pen(left + column * pane, top + row * pane, Math.min(pane, BLOCK.width - column * pane), Math.min(pane, BLOCK.height - row * pane), color);
      // a glint across each pane
      pen(left + column * pane + 1, top + row * pane + 1, 2, 1, "white");
    }
  }
  for (let k = 0; k < BLOCK.width; k += pane) pen(left + k, top, 1, BLOCK.height, "mintShade");
  for (let k = 0; k < BLOCK.height; k += pane) pen(left, top + k, BLOCK.width, 1, "mintShade");
}

/** The E: three floors on a spine, their windows lit once reached. */
function letterE(pen: Pen, x: number, y: number, isLit: boolean): void {
  const [width, height, floor] = [28, 46, 7];
  const parts = [[0, 0, floor, height], [0, 0, width, floor], [0, 20, width - 2, floor], [0, height - floor, width, floor]] as const;
  for (const [dx, dy, w, h] of parts) {
    pen(x + dx + 1, y + dy + 1, w, h, "mintShade");
  }
  for (const [dx, dy, w, h] of parts) pen(x + dx, y + dy, w, h, "ink");
  for (const [, dy, w] of parts.slice(1)) for (let k = 9; k < w - 2; k += 4) pen(x + k, y + dy + 2, 2, 3, isLit ? "amber" : "window");
}

/** The frame around the block, its corners rounded, open on the right where the 1 breaks out. */
function frame(pen: Pen, left: number, top: number): void {
  const { width, height } = BLOCK;
  pen(left + 1, top - 1, width - 2, 1, "ink");
  pen(left, top, width, 2, "ink");
  pen(left - 1, top + 1, 3, height - 2, "ink");
  pen(left, top + height - 2, width, 2, "ink");
  pen(left + width - 2, top + 1, 3, 18, "ink");
  pen(left + width - 2, top + height - 5, 3, 4, "ink");
}

/** The 1: a green tower down to the ground, its flag reaching back into the block; a lift runs in it once reached. */
function towerOne(pen: Pen, x: number, top: number, base: number, isLit: boolean): void {
  const width = 10;
  // the flag, falling to the left
  for (let k = 0; k < 13; k++) pen(x - k, top + Math.ceil(k * 0.75), 1, 9, k > 11 ? "emeraldDeep" : "emerald");
  pen(x, top, width, base - top, "emerald");
  pen(x, top, width, 1, "limeLight");
  pen(x + width - 2, top + 1, 2, base - top - 1, "emeraldDeep");
  pen(x + 3, top + 5, 3, base - top - 5, isLit ? "limeLight" : "emeraldDeep");
  for (let y = top + 5; y < base; y += 6) pen(x + 3, y, 3, 1, "emerald");
  if (isLit) pen(x + 3, top + 18, 3, 5, "white");
}

/** Books standing side by side, each a house high: its spine, the bands on it, its title's place. */
const BOOKS: readonly (readonly [number, number, PaletteColor, PaletteColor])[] = [[8, 27, "emeraldDeep", "ipeYellowLight"], [6, 33, "paper", "emerald"], [9, 24, "navyLight", "mint"], [6, 30, "redOrange", "paper"]];

function books(pen: Pen, left: number, base: number): void {
  let x = left;
  for (const [width, height, cover, band] of BOOKS) {
    pen(x, base - height, width, height, cover);
    pen(x + width - 1, base - height + 1, 1, height - 1, "ink");
    pen(x, base - height, width, 1, "white");
    for (const y of [3, 5, height - 5]) pen(x, base - height + y, width - 1, 1, band);
    pen(x + 2, base - height + 9, width - 5, Math.floor(height / 3), band);
    x += width;
  }
}

function facade(pen: Pen, cx: number, base: number, isLit: boolean): void {
  const left = cx + BLOCK.left;
  const top = base - LOBBY_ROWS - BLOCK.height;

  // the lobby, set back under the block: glass, its columns
  pen(left + 3, base - LOBBY_ROWS, BLOCK.width - 6, LOBBY_ROWS, isLit ? "ipeYellowLight" : "mintShade");
  pen(left + 3, base - LOBBY_ROWS, BLOCK.width - 6, 2, "slabBand");
  for (let k = 8; k < BLOCK.width - 6; k += 6) pen(left + k, base - LOBBY_ROWS + 2, 1, LOBBY_ROWS - 2, "emeraldDeep");
  for (const k of [3, 15, BLOCK.width - 18]) pen(left + k, base - LOBBY_ROWS, 2, LOBBY_ROWS, "offWhite");

  glass(pen, left, top, isLit);
  letterE(pen, left + 8, top + 8, isLit);
  frame(pen, left, top);
  towerOne(pen, left + BLOCK.width - 5, top + 23, base, isLit);
  books(pen, left - 31, base);
  pen(left - 31, base - 1, BLOCK.width + 36, 1, "concrete");
}

/** A doctor in a white coat, reading the answer on a phone. */
function doctor(pen: Pen, x: number, base: number, { hair, skin, pants }: { hair: PaletteColor; skin: PaletteColor; pants: PaletteColor }, isLit: boolean): void {
  pen(x + 1, base - 13, 4, 2, hair);
  pen(x, base - 12, 1, 3, hair);
  pen(x + 1, base - 11, 4, 2, skin);
  pen(x, base - 9, 5, 6, "white");
  pen(x + 2, base - 9, 1, 3, "emerald");
  pen(x, base - 5, 1, 1, "lightGray");
  pen(x + 5, base - 8, 2, 1, "white");
  pen(x + 7, base - 9, 1, 2, isLit ? "limeLight" : "slabBand");
  pen(x + 1, base - 3, 1, 3, pants);
  pen(x + 3, base - 3, 1, 3, pants);
}

function front(pen: Pen, cx: number, base: number, isLit: boolean): void {
  for (const [x, width] of [[BLOCK.left - 2, 18], [60, 14]] as const) {
    pen(cx + x, base - 3, width, 3, "tree");
    pen(cx + x, base - 4, width, 1, "treeLight");
  }
  doctor(pen, cx + 36, base, { hair: "hair", skin: "skin", pants: "churchTrim" }, isLit);
  doctor(pen, cx + 50, base, { hair: "groundDark", skin: "towerPeach", pants: "slabBand" }, isLit);
}

// ---- inside: the product, and what came of it ----

/** The archive it started from: shelves of documents up to the ceiling. */
function archive(pen: Pen, x: number, stand: number): void {
  const [width, height] = [36, 60];
  const spines: readonly PaletteColor[] = ["paper", "emerald", "offWhite", "mintShade", "emeraldDeep", "lightGray", "navyLight"];
  pen(x, stand - height, width, height, "wood");
  for (let shelf = 0; shelf < 7; shelf++) {
    const y = stand - height + 2 + shelf * 8;
    pen(x + 1, y, width - 2, 7, "ink");
    for (let k = 0; k < width - 3; k += 2) {
      const pick = jitter(shelf * 31 + k);
      if (pick < 0.08) continue;
      const rows = 5 + Math.round(jitter(shelf * 17 + k));
      pen(x + 1 + k, y + 7 - rows, 2, rows, spines[Math.floor(pick * spines.length)]);
      pen(x + 2 + k, y + 7 - rows, 1, rows, "roadDark");
    }
  }
}

/** The chat on the big screen: the question, the answer line by line with its sources marked, and the sources themselves. */
function chat(pen: Pen, x: number, y: number): void {
  const [width, height] = [66, 40];
  pen(x, y, width, height, "ink");
  pen(x + 1, y + 1, width - 2, height - 2, "white");
  pen(x + 1, y + 1, width - 2, 5, "mint");
  for (const [k, color] of (["red", "glassYellow", "emerald"] as const).entries()) pen(x + 3 + k * 3, y + 3, 2, 1, color);
  // the question
  pen(x + 26, y + 8, 36, 7, "lightGray");
  pen(x + 29, y + 10, 30, 1, "slabBand");
  pen(x + 29, y + 12, 19, 1, "slabBand");
  // the answer, a green mark where it cites
  for (const [row, words] of [30, 36, 33, 21].entries()) {
    pen(x + 5, y + 18 + row * 3, words, 1, "ink");
    pen(x + 6 + words, y + 17 + row * 3, 2, 2, "emerald");
  }
  pen(x + 31, y + 26, 1, 3, "emeraldDeep");
  // its sources
  for (const k of [0, 1, 2]) {
    pen(x + 5 + k * 19, y + 31, 17, 6, "mint");
    pen(x + 7 + k * 19, y + 33, 2, 2, "emerald");
    pen(x + 10 + k * 19, y + 33, 10, 1, "emeraldDeep");
    pen(x + 10 + k * 19, y + 35, 6, 1, "mintShade");
  }
}

/** Its users, one pixel each: 40 across, 25 down, a thousand. Together they draw its mark. */
const USERS = { across: 40, down: 25 };
/** The mark in the crowd, from the panel's top left: the E, then the 1 with its flag. */
const MARK: readonly (readonly [number, number, number, number, PaletteColor])[] = [
  [8, 4, 3, 17, "white"], [8, 4, 12, 3, "white"], [8, 11, 11, 3, "white"], [8, 18, 12, 3, "white"],
  [27, 9, 4, 12, "lime"], [25, 10, 2, 3, "lime"], [23, 11, 2, 3, "lime"],
];

function users(pen: Pen, x: number, y: number): void {
  pen(x, y, USERS.across + 4, USERS.down + 4, "ink");
  for (let row = 0; row < USERS.down; row++) {
    for (let column = 0; column < USERS.across; column++) {
      const mark = MARK.find(([left, top, width, height]) => column >= left && column < left + width && row >= top && row < top + height);
      const shade = jitter(row * 57 + column * 3);
      // everyone a little different: a crowd, not a wall
      const color: PaletteColor = mark ? (shade < 0.22 ? "limeLight" : mark[4]) : shade < 0.3 ? "emerald" : "emeraldDeep";
      pen(x + 2 + column, y + 2 + row, 1, 1, color);
    }
  }
}

/** The queue's workers in their rack, a light for each: four across, eight down, 32 in parallel. */
function workers(pen: Pen, x: number, stand: number): void {
  pen(x, stand - 52, 22, 52, "ink");
  pen(x + 1, stand - 51, 20, 49, "wheel");
  for (let row = 0; row < 8; row++) {
    const y = stand - 49 + row * 6;
    pen(x + 2, y, 18, 5, "ink");
    for (let light = 0; light < 4; light++) pen(x + 4 + light * 4, y + 2, 2, 1, (row * 3 + light) % 5 === 0 ? "amber" : "lime");
  }
}

const interior: Interior = {
  room: { width: 200, height: 84, wall: "offWhite", dado: "mint", floor: "concrete", floorSpeck: "concreteShade" },
  kind: "office",
  furniture: [84, 112, 140],
  andreAt: 58,
  dress(pen, { stand }) {
    archive(pen, 4, stand);
    chat(pen, 48, 9);
    users(pen, 123, 10);
    workers(pen, 174, stand);
  },
};

export const evidenceone = defineBuilding({ facade, door: DOOR, front, interior });
