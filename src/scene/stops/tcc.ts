import type { Interior } from "../interior";
import type { Pen } from "../places/kit";
import type { OutsideState, StopArt } from "./art";

/**
 * The TCC, Investyo (issue 010, 2026-12-23): André's final project at ETEC, an app for financial
 * education. Outside, a piggy bank, its door on the stop and a coin over its slot; reached, the
 * coin lifts and shines and the door's window lights. Inside, the room where it was presented.
 */

const WIDTH = 30;
const HALF = WIDTH / 2;
const BODY = 18;
const LEGS = 4;
/** The snout reaches past the body on the right, the tail on the left. */
const SNOUT = 4;
const TAIL = 3;

function drawOutside(pen: Pen, cx: number, base: number, { isLit, door }: OutsideState): void {
  const x = cx - HALF;
  const top = base - LEGS - BODY;
  for (const legX of [x + 3, x + 8, x + WIDTH - 11, x + WIDTH - 6]) pen(legX, base - LEGS, 3, LEGS, "ipePink");
  // the body, round at its ends, its belly a shade darker
  pen(x + 2, top + 2, WIDTH - 4, BODY - 2, "wallPink");
  pen(x, top + 5, WIDTH, BODY - 8, "wallPink");
  pen(x + 2, top + BODY - 1, WIDTH - 4, 1, "ipePink");
  // the head: snout, nostrils, eye, ear; the curly tail
  pen(x + WIDTH - 1, top + 8, SNOUT, 5, "ipePink");
  pen(x + WIDTH + 1, top + 9, 1, 1, "ink");
  pen(x + WIDTH + 1, top + 11, 1, 1, "ink");
  pen(x + WIDTH - 7, top + 6, 2, 2, "ink");
  pen(x + WIDTH - 10, top, 4, 3, "ipePink");
  pen(x - 2, top + 7, 2, 1, "ipePink");
  pen(x - TAIL, top + 6, 1, 1, "ipePink");
  // the slot and its coin, lifting and shining once reached
  pen(cx - 4, top + 2, 8, 1, "ink");
  const coinTop = top - 4 - (isLit ? 2 : 0);
  pen(cx - 2, coinTop, 4, 4, "glassYellow");
  pen(cx - 2, coinTop, 1, 1, isLit ? "white" : "sunCore");
  // the door, on the stop: a wooden leaf with a little window, swinging open to the dark
  pen(cx - 4, top + 7, 8, BODY - 7, "ipePink");
  pen(cx - 3, top + 8, 6, BODY - 8, "ink");
  if (door >= 1) return;
  const leaf = Math.max(1, Math.round(6 * (1 - door)));
  pen(cx - 3, top + 8, leaf, BODY - 8, "wood");
  if (leaf >= 4) {
    pen(cx - 2, top + 10, 4, 3, isLit ? "amber" : "window");
    pen(cx + leaf - 5, top + 14, 1, 1, "glassYellow");
  }
}

export const tccOutside: StopArt = { reach: HALF + SNOUT, draw: drawOutside };

// ---- inside: the room where it was presented ----

/** The projector screen, pulled down, showing Investyo: its header, a rising chart, coins. */
function projection(pen: Pen, x: number, y: number, width: number, height: number): void {
  pen(x - 2, y - 2, width + 4, 2, "roadDark");
  pen(x, y, width, height, "white");
  pen(x, y + height, width, 1, "lightGray");
  // the app, in a phone on the screen
  const phoneX = x + Math.floor(width / 2) - 8;
  pen(phoneX, y + 3, 16, height - 6, "ink");
  pen(phoneX + 1, y + 4, 14, height - 8, "screenGlow");
  pen(phoneX + 1, y + 4, 14, 3, "signGreen");
  const chart = [[1, 9], [3, 8], [5, 9], [7, 6], [9, 7], [11, 4], [13, 2]] as const;
  for (const [dx, dy] of chart) pen(phoneX + dx, y + 8 + dy, 2, 1, "glassGreen");
  for (const dx of [2, 7]) pen(phoneX + dx, y + height - 9, 3, 3, "glassYellow");
  // the slides' title and points, as shapes
  pen(x + 3, y + 4, 10, 2, "signGreen");
  for (const line of [0, 1, 2]) pen(x + 3, y + 9 + line * 4, 8 - line * 2, 1, "lightGray");
}

/** The panel's table, its cloth, their papers, and a little piggy bank. */
function panelTable(pen: Pen, x: number, stand: number): void {
  pen(x, stand - 10, 34, 2, "woodLight");
  pen(x, stand - 8, 34, 6, "red");
  pen(x, stand - 8, 34, 1, "brickDark");
  pen(x + 2, stand - 2, 1, 2, "wood");
  pen(x + 31, stand - 2, 1, 2, "wood");
  for (const paperX of [x + 4, x + 12, x + 25]) pen(paperX, stand - 11, 4, 1, "white");
  pen(x + 18, stand - 14, 5, 4, "wallPink");
  pen(x + 23, stand - 13, 1, 2, "ipePink");
  pen(x + 19, stand - 15, 3, 1, "ink");
}

export const tccInterior: Interior = {
  room: { width: 200, height: 84, wall: "paper", dado: "wallBlue", floor: "lightGray", floorSpeck: "concreteShade" },
  kind: "classroom",
  furniture: [14, 30, 46],
  andreAt: 66,
  dress(pen, { stand }) {
    projection(pen, 80, 12, 62, 40);
    panelTable(pen, 156, stand);
  },
};
