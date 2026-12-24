import type { PaletteColor } from "../draw-op";
import type { Interior } from "../interior";
import type { Pen } from "../places/kit";
import { defineBuilding, type Door } from "./building";

/**
 * Doctor Assistant, where André builds reliability (issue 010, 2026-12-24): its mark as a building,
 * a medical cross made of speech bubbles with a robot's face. It sleeps until he arrives, then
 * opens its eyes and smiles. What it does stands around it: the consultation's sound wave comes in
 * on the left, the clinical record comes out on the right. Inside, a consultation being recorded,
 * the reports going through the quality gate, and the graph of medical concepts on the wall.
 */

/** The face's block, from the stop's x: the door is under its left half, the lower bubble's tail past it. */
const FACE = { left: -21, width: 68, height: 32 };
const LOBBY_ROWS = 20;
/** The white seam between the mark's three pieces. */
const SEAM = 2;
const TAIL = { width: 25, height: 18 };
const DOOR: Door = { width: 14, height: 12, frame: "white", opens: "slide", leaf: "tealLight", shine: "white", mullion: "tealDeep" };

/** The face: asleep, or awake with a smile between its eyes. */
function face(pen: Pen, cx: number, top: number, isLit: boolean): void {
  const left = cx + FACE.left;
  const { width, height } = FACE;
  // the block, its corners rounded
  pen(left + 2, top, width - 4, height, "teal");
  pen(left + 1, top + 1, width - 2, height - 2, "teal");
  pen(left, top + 2, width, height - 4, "teal");
  pen(left + 2, top, width - 4, 1, "tealLight");
  pen(left + 2, top + height - 2, width - 4, 2, "tealDeep");
  pen(left + width - 2, top + 2, 2, height - 4, "tealDeep");
  const middle = left + width / 2;
  const eyes = [middle - 15, middle + 8];
  if (!isLit) {
    for (const x of eyes) {
      pen(x, top + 14, 1, 1, "white");
      pen(x + 1, top + 15, 5, 1, "white");
      pen(x + 6, top + 14, 1, 1, "white");
    }
    pen(middle - 3, top + 21, 6, 1, "tealLight");
    return;
  }
  for (const x of eyes) {
    pen(x + 1, top + 9, 5, 8, "white");
    pen(x, top + 10, 7, 6, "white");
    pen(x + 3, top + 11, 2, 3, "tealInk");
  }
  // the smile, from eye to eye
  const smile = [[-9, 17], [-8, 18], [-7, 19], [-6, 20], [-4, 21], [-2, 22]] as const;
  for (const [dx, dy] of smile) {
    pen(middle + dx, top + dy, 2, 1, "white");
    pen(middle - dx - 2, top + dy, 2, 1, "white");
  }
  pen(middle - 2, top + 22, 4, 1, "white");
}

/** The upper bubble's tail, a sail on the roof: straight on the right, falling away to the left. */
function upperTail(pen: Pen, right: number, bottom: number): void {
  for (let row = 0; row < TAIL.height; row++) {
    const width = Math.max(2, Math.round((TAIL.width * (row + 1)) / TAIL.height));
    pen(right - width, bottom - TAIL.height + row, width, 1, "teal");
    pen(right - width, bottom - TAIL.height + row, 1, 1, "tealLight");
  }
  pen(right - 1, bottom - TAIL.height + 1, 1, TAIL.height - 1, "tealDeep");
}

/** The lower one, standing on its point: straight on the left, falling away to the right. */
function lowerTail(pen: Pen, left: number, base: number): void {
  for (let row = 0; row < TAIL.height; row++) {
    const width = Math.max(3, Math.round((TAIL.width * (TAIL.height - row)) / TAIL.height));
    pen(left, base - TAIL.height + row, width, 1, "teal");
    pen(left + width - 1, base - TAIL.height + row, 1, 1, "tealDeep");
  }
  pen(left, base - TAIL.height, 1, TAIL.height, "tealLight");
}

/** The consultation as sound, louder as it comes to the building; it plays once he's there. */
const WAVE = [3, 6, 4, 9, 14, 8, 5, 11, 19, 25, 16, 9, 13, 21] as const;

function soundWave(pen: Pen, right: number, base: number, isLit: boolean): void {
  WAVE.forEach((height, i) => {
    const x = right - (WAVE.length - i) * 3;
    pen(x, base - 2 - height, 2, height, isLit ? (height > 12 ? "teal" : "tealLight") : "hazeShade");
    if (isLit) pen(x, base - 2 - height, 2, 1, "white");
  });
  pen(right - WAVE.length * 3 - 1, base - 2, WAVE.length * 3 + 1, 2, "offWhite");
}

/** The record it writes, on a clipboard as tall as a kiosk; its lines fill in once he's there. */
function record(pen: Pen, x: number, base: number, isLit: boolean): void {
  pen(x, base - 31, 20, 31, "tealInk");
  pen(x + 2, base - 28, 16, 26, "white");
  pen(x + 6, base - 33, 8, 4, "lightGray");
  pen(x + 8, base - 34, 4, 1, "lightGray");
  const line = (row: number, width: number, color: PaletteColor) => pen(x + 4, base - 26 + row, width, 1, isLit ? color : "lightGray");
  // a heading and its lines, four times over
  for (const [k, widths] of ([[11, 8], [12, 6], [9, 11], [12, 7]] as const).entries()) {
    line(k * 6, 5, "teal");
    widths.forEach((width, i) => line(k * 6 + 2 + i * 2, width, "slabBand"));
  }
}

function facade(pen: Pen, cx: number, base: number, isLit: boolean): void {
  const left = cx + FACE.left;
  // the lobby, set back under the face: glass between white columns
  pen(left + 4, base - LOBBY_ROWS, FACE.width - 8, LOBBY_ROWS, isLit ? "ipeYellowLight" : "tealInk");
  pen(left + 4, base - LOBBY_ROWS, FACE.width - 8, 2, "offWhite");
  for (let k = 9; k < FACE.width - 6; k += 6) pen(left + k, base - LOBBY_ROWS + 2, 1, LOBBY_ROWS - 2, "tealDeep");
  for (const k of [4, FACE.width - 6]) pen(left + k, base - LOBBY_ROWS, 2, LOBBY_ROWS, "offWhite");

  const top = base - LOBBY_ROWS - FACE.height;
  pen(left + 11, top - SEAM, 27, SEAM, "offWhite");
  upperTail(pen, left + 37, top - SEAM);
  face(pen, cx, top, isLit);
  lowerTail(pen, cx + 11, base);
  soundWave(pen, left - 2, base, isLit);
  record(pen, left + FACE.width + 5, base, isLit);
  pen(left, base - 1, FACE.width + 5, 1, "concrete");
}

// ---- inside ----

/** Someone sitting at a desk, seen from the side, facing `to` the other: as tall as André, less the legs. */
function sitter(pen: Pen, x: number, stand: number, to: -1 | 1, look: { hair: PaletteColor; skin: PaletteColor; top: PaletteColor; legs: PaletteColor }): void {
  const part = (dx: number, up: number, width: number, height: number, color: PaletteColor) => pen(to === 1 ? x + dx : x + 8 - dx - width, stand - up, width, height, color);
  // the chair
  part(0, 9, 1, 6, "roadDark");
  part(0, 4, 5, 1, "roadDark");
  part(2, 3, 1, 3, "roadDark");
  // head, body, legs
  part(1, 14, 4, 2, look.hair);
  part(1, 13, 1, 3, look.hair);
  part(2, 12, 3, 2, look.skin);
  part(1, 10, 4, 6, look.top);
  part(4, 8, 3, 1, look.top);
  part(2, 5, 5, 1, look.legs);
  part(6, 4, 1, 4, look.legs);
}

/** A consultation: the doctor and the patient talk, the phone on the desk listens. */
function consultation(pen: Pen, x: number, stand: number): void {
  sitter(pen, x, stand, 1, { hair: "hair", skin: "skin", top: "white", legs: "slabBand" });
  sitter(pen, x + 30, stand, -1, { hair: "groundDark", skin: "towerPeach", top: "orange", legs: "churchTrim" });
  pen(x + 9, stand - 7, 20, 2, "white");
  pen(x + 9, stand - 5, 20, 1, "lightGray");
  for (const leg of [10, 27]) pen(x + leg, stand - 4, 1, 4, "roadDark");
  pen(x + 18, stand - 10, 2, 3, "ink");
  // it's recording
  for (const [dx, height, color] of [[15, 3, "teal"], [22, 3, "teal"], [13, 5, "tealDeep"], [24, 5, "tealDeep"]] as const) pen(x + dx, stand - 11 - Math.floor(height / 2), 1, height, color);
}

/** What it makes of it, on the screen above: the sound on top, the record below. */
function transcript(pen: Pen, x: number, y: number): void {
  pen(x, y, 46, 32, "tealInk");
  pen(x + 1, y + 1, 44, 30, "white");
  pen(x + 1, y + 1, 44, 12, "tealInk");
  [2, 4, 7, 3, 6, 9, 5, 2, 4, 8, 6, 3, 5, 2].forEach((height, i) => pen(x + 3 + i * 3, y + 7 - Math.floor(height / 2), 2, height, i % 4 ? "teal" : "tealLight"));
  for (const [k, widths] of ([[16, 12], [11, 17], [17, 9], [13, 15]] as const).entries()) {
    const [left, top] = [x + 4 + (k % 2) * 21, y + 16 + Math.floor(k / 2) * 8];
    pen(left, top, 7, 1, "teal");
    widths.forEach((width, i) => pen(left, top + 2 + i * 2, width, 1, "lightGray"));
  }
}

/** Each level of the graph in its own color, from the broadest concept down, and how many show. */
const LEVELS: readonly { color: PaletteColor; across: number }[] = [
  { color: "white", across: 2 },
  { color: "tealLight", across: 4 },
  { color: "emerald", across: 7 },
  { color: "amber", across: 11 },
  { color: "ipePink", across: 15 },
];
/** Extra parents, which make it a graph and not a tree: [level, child, parent on the level above]. */
const SECOND_PARENTS = [[1, 1, 1], [2, 3, 2], [3, 4, 3], [3, 8, 4], [4, 5, 4], [4, 12, 8]] as const;
/** The path open on the screen: one concept and its ancestors, a column per level. */
const OPEN_PATH = [1, 2, 4, 7, 10] as const;

/** The graph of medical concepts, level by level, one path through it open. */
function conceptGraph(pen: Pen, x: number, y: number): void {
  const [width, height] = [108, 45];
  pen(x, y, width, height, "ink");
  pen(x + 1, y + 1, width - 2, height - 2, "tealInk");
  const node = (level: number, index: number) => ({ x: x + 12 + Math.round(((index + 0.5) * (width - 17)) / LEVELS[level].across), y: y + 4 + level * 9 });
  const link = (level: number, child: number, parent: number, color: PaletteColor) => {
    const [from, to] = [node(level - 1, parent), node(level, child)];
    pen(from.x, from.y + 3, 1, 3, color);
    pen(Math.min(from.x, to.x), from.y + 5, Math.abs(from.x - to.x) + 1, 1, color);
    pen(to.x, from.y + 5, 1, 4, color);
  };
  const parentOf = (level: number, child: number) => Math.floor((child * LEVELS[level - 1].across) / LEVELS[level].across);
  LEVELS.forEach(({ across }, level) => {
    if (level > 0) for (let child = 0; child < across; child++) link(level, child, parentOf(level, child), "slabBand");
  });
  for (const [level, child, parent] of SECOND_PARENTS) link(level, child, parent, "slabBand");
  for (let level = 1; level < LEVELS.length; level++) link(level, OPEN_PATH[level], OPEN_PATH[level - 1], "lime");
  LEVELS.forEach(({ color, across }, level) => {
    // the level's label, in its color
    pen(x + 3, y + 4 + level * 9, 6, 3, color);
    for (let index = 0; index < across; index++) {
      const { x: at, y: row } = node(level, index);
      const isOpen = OPEN_PATH[level] === index;
      // the last level is packed: its concepts are narrower
      const half = level === LEVELS.length - 1 ? 1 : 2;
      if (isOpen) pen(at - half - 1, row - 1, half * 2 + 3, 5, "lime");
      pen(at - half, row, half * 2 + 1, 3, color);
    }
  });
}

/** The quality gate over the belt: reports in on the left, past its light, out approved. */
function qualityGate(pen: Pen, x: number, stand: number): void {
  pen(x, stand - 23, 22, 5, "teal");
  pen(x, stand - 23, 22, 1, "tealLight");
  for (const post of [0, 18]) pen(x + post, stand - 18, 4, 18, "tealDeep");
  pen(x + 8, stand - 22, 6, 3, "ink");
  pen(x + 9, stand - 21, 4, 1, "lime");
}

/** A report on the belt; past the gate it carries its green check. */
function report(pen: Pen, x: number, stand: number, isApproved: boolean): void {
  pen(x, stand - 18, 8, 9, "white");
  pen(x, stand - 18, 8, 1, "teal");
  for (const [row, width] of [[2, 5], [4, 6], [6, 3]] as const) pen(x + 1, stand - 18 + row, width, 1, "lightGray");
  if (!isApproved) return;
  pen(x + 4, stand - 12, 1, 1, "emeraldDeep");
  pen(x + 5, stand - 11, 1, 1, "emeraldDeep");
  pen(x + 6, stand - 13, 1, 2, "emeraldDeep");
  pen(x + 7, stand - 14, 1, 1, "emeraldDeep");
}

const interior: Interior = {
  room: { width: 200, height: 84, wall: "offWhite", dado: "tealLight", floor: "lightGray", floorSpeck: "concreteShade" },
  kind: "workshop",
  furniture: [92, 118, 144, 170],
  andreAt: 62,
  dress(pen, { stand }) {
    transcript(pen, 6, 9);
    consultation(pen, 10, stand);
    conceptGraph(pen, 88, 5);
    for (const x of [96, 112]) report(pen, x, stand, false);
    for (const x of [154, 169, 184]) report(pen, x, stand, true);
    qualityGate(pen, 126, stand);
  },
};

export const doctorAssistant = defineBuilding({ facade, door: DOOR, interior });
