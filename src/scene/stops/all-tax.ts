import type { PaletteColor } from "../draw-op";
import type { Interior } from "../interior";
import { bigTree, type Pen } from "../places/kit";
import { defineBuilding, type Door } from "./building";

/**
 * ALL TAX, a short stay (issue 010, 2026-12-24): a plain corporate block in the navy of its logo,
 * the name across its top, bands of windows that light up floor by floor once reached. Inside, an
 * office like any other, with what he worked on up on the wall: services around an event bus, and
 * a page put together from micro-frontends.
 */

const HALF = 28;
const HEIGHT = 62;
const SIGN_ROWS = 15;
const LOBBY_ROWS = 14;
/** The low wing on its right. */
const WING = { width: 20, height: 19 };
const DOOR: Door = { width: 12, height: 11, frame: "offWhite", opens: "slide", leaf: "towerWindow", shine: "skyLow", mullion: "offWhite" };

/** Its wordmark, each A with its foot cut short (spec §3.6: a real sign, the stop's name only). */
const WORDMARK = [
  "...##....##....##....######...##....##....##",
  "...###...##....##....######...###....##..##.",
  "..####...##....##......##....####.....####..",
  "..##.##..##....##......##....##.##.....##...",
  ".##..##..##....##......##...##..##....####..",
  ".###..##.#####.#####...##...###..##..##..##.",
  "####..##.#####.#####...##..####..##.##....##",
] as const;

function facade(pen: Pen, cx: number, base: number, isLit: boolean): void {
  const left = cx - HALF;
  const width = HALF * 2;
  const top = base - HEIGHT;

  // the wing: a white slab over glass
  const wing = cx + HALF;
  pen(wing, base - WING.height, WING.width, WING.height, "offWhite");
  pen(wing, base - WING.height + 3, WING.width - 2, WING.height - 5, isLit ? "amber" : "towerWindow");
  if (isLit) pen(wing, base - WING.height + 3, WING.width - 2, 3, "glassYellow");
  for (let k = 4; k < WING.width - 2; k += 5) pen(wing + k, base - WING.height + 3, 1, WING.height - 5, "navy");
  pen(wing, base - WING.height + 2, WING.width, 1, "lightGray");

  // the block, its side in shade
  pen(left, top, width, HEIGHT, "navy");
  pen(left + width - 3, top, 3, HEIGHT, "navyDeep");

  // floors: a band of windows, a white line under it
  const floors = top + SIGN_ROWS;
  for (let floor = 0; floor * 6 + 6 <= HEIGHT - SIGN_ROWS - LOBBY_ROWS + 1; floor++) {
    const y = floors + floor * 6;
    pen(left + 3, y, width - 8, 4, "navyLight");
    for (let pane = 0; pane < 12; pane++) {
      const x = left + 3 + pane * 4;
      const isOn = isLit && (floor * 5 + pane * 3) % 7 < 3;
      pen(x, y, 3, 4, isOn ? "amber" : "lake");
      if (isOn) pen(x, y, 3, 1, "glassYellow");
      else pen(x, y, (pane + floor) % 3 ? 1 : 2, 2, "lakeLight");
    }
    pen(left, y + 4, width - 3, 1, "offWhite");
  }

  // the sign across the top
  pen(left, top, width, 1, "navyLight");
  pen(left - 1, top + SIGN_ROWS - 2, width + 1, 1, "offWhite");
  WORDMARK.forEach((row, dy) => [...row].forEach((char, dx) => char === "#" && pen(left + 5 + dx, top + 4 + dy, 1, 1, "white")));

  // the lobby: glass between white columns, under a slab that reaches out over the door
  const lobby = base - LOBBY_ROWS;
  pen(left + 2, lobby + 2, width - 4, LOBBY_ROWS - 2, isLit ? "amber" : "navyLight");
  if (isLit) pen(left + 2, lobby + 2, width - 4, 3, "glassYellow");
  for (let k = 2; k < width - 2; k += 6) pen(left + k, lobby + 2, 1, LOBBY_ROWS - 2, "navy");
  for (const k of [0, 13, width - 15, width - 2]) pen(left + k, lobby + 2, 2, LOBBY_ROWS - 2, "offWhite");
  pen(left - 3, lobby, width + 6, 2, "offWhite");
  pen(left - 3, lobby + 2, width + 6, 1, "lightGray");
  pen(left - 3, base - 1, width + WING.width + 3, 1, "concrete");
}

function hedge(pen: Pen, x: number, width: number, base: number): void {
  pen(x, base - 4, width, 4, "tree");
  pen(x, base - 4, width, 1, "treeLight");
}

function front(pen: Pen, cx: number, base: number): void {
  bigTree(pen, cx - 44, 24, 17, base);
  hedge(pen, cx - 34, 20, base);
  hedge(pen, cx + 14, 32, base);
}

// ---- inside: the office ----

/** Services on both sides of an event bus, each hanging from it by a line; the one with AI glows. */
function eventBus(pen: Pen, x: number, y: number): void {
  const [width, height] = [92, 38];
  pen(x, y, width, height, "ink");
  pen(x + 1, y + 1, width - 2, height - 2, "navyDeep");
  const bus = y + 18;
  pen(x + 5, bus, width - 10, 3, "amber");
  // events going by
  for (let k = 9; k < width - 8; k += 7) pen(x + k, bus + 1, 3, 1, "ink");
  const services = [[7, "up", "lake"], [28, "up", "limeLight"], [49, "up", "lake"], [70, "up", "ipePink"], [17, "down", "glassGreen"], [38, "down", "lake"], [59, "down", "orange"]] as const;
  for (const [dx, side, color] of services) {
    const top = side === "up" ? y + 4 : bus + 7;
    pen(x + dx + 7, side === "up" ? top + 9 : bus + 3, 1, side === "up" ? bus - top - 9 : 4, "lightGray");
    pen(x + dx, top, 15, 9, color);
    pen(x + dx + 1, top + 1, 13, 7, "navy");
    if (color === "limeLight") spark(pen, x + dx + 7, top + 4);
    else {
      pen(x + dx + 3, top + 3, 9, 1, color);
      pen(x + dx + 3, top + 5, 6, 1, "lightGray");
    }
  }
}

/** The four-pointed spark that says AI. */
function spark(pen: Pen, x: number, y: number): void {
  pen(x, y - 3, 1, 7, "lime");
  pen(x - 3, y, 7, 1, "lime");
  pen(x - 1, y - 1, 3, 3, "limeLight");
}

/** A page in its browser window, put together from pieces that don't quite touch: each one its own app. */
function microFrontends(pen: Pen, x: number, y: number): void {
  pen(x, y, 44, 34, "navy");
  pen(x + 1, y + 5, 42, 28, "white");
  for (const [k, color] of (["redOrange", "glassYellow", "glassGreen"] as const).entries()) pen(x + 2 + k * 3, y + 2, 2, 1, color);
  const pieces: readonly (readonly [number, number, number, number, PaletteColor])[] = [[3, 7, 38, 5, "navyLight"], [3, 14, 10, 17, "lake"], [15, 14, 26, 9, "glassYellow"], [15, 25, 12, 6, "ipePink"], [29, 25, 12, 6, "glassGreen"]];
  for (const [dx, dy, width, height, color] of pieces) pen(x + dx, y + dy, width, height, color);
  // a little of each: a menu, a chart, buttons
  for (const row of [0, 1, 2]) pen(x + 5, y + 17 + row * 4, 6, 1, "white");
  for (const [k, bar] of [3, 5, 4, 6, 7].entries()) pen(x + 18 + k * 4, y + 22 - bar, 3, bar, "navy");
  for (const dx of [18, 32]) pen(x + dx, y + 27, 6, 2, "white");
}

/** A tall cabinet of binders: a tax company's paper. */
function binders(pen: Pen, x: number, stand: number): void {
  pen(x, stand - 38, 26, 38, "woodLight");
  pen(x, stand - 38, 26, 1, "wood");
  const colors = ["paper", "navyLight", "paper", "lake", "redOrange", "paper", "navyLight", "paper"] as const;
  for (const shelf of [0, 1, 2]) {
    const y = stand - 36 + shelf * 12;
    pen(x + 1, y, 24, 10, "navyDeep");
    colors.forEach((_, k) => {
      const color = colors[(k + shelf * 3) % colors.length];
      if ((k + shelf * 2) % 7 === 6) return;
      pen(x + 1 + k * 3, y + 1 + ((k + shelf) % 3 === 0 ? 1 : 0), 2, 9 - ((k + shelf) % 3 === 0 ? 1 : 0), color);
      pen(x + 1 + k * 3, y + 4, 2, 1, "lightGray");
    });
  }
}

function plant(pen: Pen, x: number, stand: number): void {
  pen(x + 3, stand - 7, 7, 7, "offWhite");
  pen(x + 3, stand - 7, 7, 1, "lightGray");
  for (const [dx, dy, height] of [[1, 17, 8], [3, 21, 14], [6, 24, 17], [9, 20, 13], [11, 16, 7]] as const) {
    pen(x + dx, stand - dy, 2, height, dx % 2 ? "treeLight" : "tree");
  }
}

const interior: Interior = {
  room: { width: 200, height: 84, wall: "offWhite", dado: "navy", floor: "lightGray", floorSpeck: "concreteShade" },
  kind: "office",
  furniture: [96, 128, 160],
  andreAt: 60,
  dress(pen, { stand }) {
    binders(pen, 6, stand);
    plant(pen, 36, stand);
    microFrontends(pen, 46, 7);
    eventBus(pen, 100, 9);
  },
};

export const allTax = defineBuilding({ facade, door: DOOR, front, interior });
