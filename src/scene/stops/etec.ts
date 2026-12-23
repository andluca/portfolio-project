import type { PaletteColor } from "../draw-op";
import type { Interior } from "../interior";
import type { Pen } from "../places/kit";
import type { OutsideState, StopArt } from "./art";

/**
 * ETEC, drawn after André's photo of it (issue 010, 2026-12-23): red brick below a cream band, the
 * steel-framed ribbon window upstairs, the curved concrete pergola over the roof, imperial palms
 * and globe lamps in front, the glass entrance on the stop. The glass stays blue; once reached,
 * the lamps light up. Inside, the systems development lab.
 */

const WIDTH = 88;
const HALF = WIDTH / 2;
/** The pergola overhangs the walls by this much on each side. */
const OVERHANG = 2;
const DOOR = { half: 7, rows: 12 };

function imperialPalm(pen: Pen, x: number, height: number, base: number): void {
  pen(x, base - height, 2, height, "towerShade");
  pen(x, base - height, 1, height, "lightGray");
  pen(x, base - height - 4, 2, 4, "treeLight");
  const top = base - height - 4;
  const fronds = [[-6, 0, 6], [2, 0, 6], [-9, 1, 4], [7, 1, 4], [-11, 2, 3], [10, 2, 3], [-12, 3, 2], [12, 3, 2], [-3, -1, 8], [-1, -2, 4]] as const;
  for (const [dx, dy, width] of fronds) pen(x + dx, top + dy, width, 1, dy < 1 ? "palm" : "tree");
}

function globeLamp(pen: Pen, x: number, base: number, isLit: boolean): void {
  pen(x, base - 13, 1, 13, "lightGray");
  pen(x - 1, base - 16, 3, 3, isLit ? "glassYellow" : "white");
}

/** The glass entrance: two leaves that slide apart from a dark hall. */
function entrance(pen: Pen, cx: number, base: number, door: number): void {
  pen(cx - DOOR.half - 1, base - DOOR.rows - 2, DOOR.half * 2 + 2, DOOR.rows + 1, "roadDark");
  pen(cx - DOOR.half, base - DOOR.rows - 1, DOOR.half * 2, DOOR.rows, "ink");
  const shift = Math.round(door * DOOR.half);
  const leaf = DOOR.half - shift;
  if (leaf <= 0) return;
  for (const left of [cx - DOOR.half, cx + shift]) {
    pen(left, base - DOOR.rows - 1, leaf, DOOR.rows, "towerWindow");
    pen(left, base - DOOR.rows - 1, leaf, 1, "skyLow");
  }
  pen(cx - shift - 1, base - DOOR.rows - 1, 1, DOOR.rows, "roadDark");
  pen(cx + shift, base - DOOR.rows - 1, 1, DOOR.rows, "roadDark");
  pen(cx - DOOR.half - 3, base - DOOR.rows - 3, DOOR.half * 2 + 6, 1, "concreteShade");
}

function drawOutside(pen: Pen, cx: number, base: number, { isLit, door }: OutsideState): void {
  const x = cx - HALF;
  // the ground floor: brick with mortar lines, the band at the door's head
  pen(x, base - 20, WIDTH, 20, "brick");
  for (let y = base - 19; y < base - 1; y += 3) {
    for (let k = x + (((y % 2) + 2) % 2) * 3 + 1; k < x + WIDTH - 2; k += 7) pen(k, y, 3, 1, "brickDark");
  }
  pen(x, base - 1, WIDTH, 1, "concreteShade");
  pen(x, base - 16, WIDTH, 2, "concrete");
  for (const wx of [x + 6, x + 18, cx + 14, cx + 26]) {
    pen(wx, base - 12, 8, 7, "roadDark");
    pen(wx + 1, base - 11, 6, 5, "towerWindow");
    pen(wx + 1, base - 11, 6, 1, "skyLow");
  }
  entrance(pen, cx, base, door);
  // upstairs: the ribbon window between steel mullions
  pen(x, base - 38, WIDTH, 15, "roadDark");
  for (let k = x + 1; k < x + WIDTH - 1; k += 5) {
    pen(k, base - 37, 4, 6, "towerWindow");
    pen(k, base - 30, 4, 6, "towerWindow");
    pen(k, base - 37, 4, 1, "skyLow");
  }
  // the fascia and the pergola's curved beams
  const span = WIDTH + OVERHANG * 2;
  pen(x - OVERHANG, base - 41, span, 3, "concrete");
  pen(x - OVERHANG, base - 38, span, 1, "concreteShade");
  for (let k = 0; k <= span; k++) {
    const rise = Math.round(7 * Math.sin((k / span) * Math.PI));
    pen(x - OVERHANG + k, base - 45 - rise, 1, 2, "concrete");
    pen(x - OVERHANG + k, base - 43 - rise, 1, 1, "concreteShade");
    if (k % 11 === 0) pen(x - OVERHANG + k, base - 42 - rise, 1, rise + 1, "concrete");
  }
  imperialPalm(pen, cx - 22, 52, base);
  imperialPalm(pen, cx + 27, 58, base);
  globeLamp(pen, cx - 34, base, isLit);
  globeLamp(pen, cx + 36, base, isLit);
}

export const etecOutside: StopArt = { reach: HALF + OVERHANG, draw: drawOutside };

// ---- inside: the lab ----

/** A ribbon window between steel mullions, with a palm's crown outside. */
function ribbonWindow(pen: Pen, x: number, y: number, width: number, height: number): void {
  pen(x, y, width, height, "roadDark");
  for (let k = x + 1; k + 6 < x + width; k += 7) {
    pen(k, y + 1, 6, height - 2, "skyLow");
    pen(k, y + 1, 6, Math.floor((height - 2) / 2), "skyLower");
  }
  const palmX = x + Math.floor(width * 0.7);
  pen(palmX, y + 6, 2, height - 7, "towerShade");
  for (const [dx, dy, w] of [[-7, 0, 7], [2, 0, 7], [-10, 1, 4], [8, 1, 4], [-4, -1, 9]] as const) pen(palmX + dx, y + 5 + dy, w, 1, "palm");
  for (let k = x + 1; k + 6 < x + width; k += 7) pen(k + 6, y + 1, 1, height - 2, "roadDark");
}

/** Chalked lines of code: shapes, never letters (text stays HTML). */
const CHALK_LINES = [[2, 14], [4, 10], [6, 16], [6, 8], [4, 6], [2, 4], [2, 18], [4, 12]] as const;

function chalkboard(pen: Pen, x: number, y: number, width: number, height: number): void {
  pen(x - 1, y - 1, width + 2, height + 2, "wood");
  pen(x, y, width, height, "signGreen");
  CHALK_LINES.forEach(([indent, length], line) => {
    if (3 + line * 3 > height - 3) return;
    pen(x + 3 + indent, y + 3 + line * 3, Math.min(length, width - indent - 6), 1, line % 3 === 2 ? "lightGray" : "white");
  });
  pen(x + 2, y + height + 1, width - 4, 1, "woodLight");
}

/** Hung from a ribbon: the face, its shine. */
function medal(pen: Pen, x: number, y: number, face: PaletteColor, shine: PaletteColor, ribbon: PaletteColor): void {
  pen(x, y + 2, 1, 4, ribbon);
  pen(x + 2, y + 2, 1, 4, ribbon);
  pen(x + 1, y + 5, 1, 1, ribbon);
  pen(x, y + 6, 3, 3, face);
  pen(x, y + 6, 1, 1, shine);
}

/** The trophy for first place in the entrance exam, then the OBMEP bronze and the two Canguru silvers. */
function achievements(pen: Pen, x: number, y: number): void {
  pen(x, y + 12, 30, 2, "wood");
  pen(x + 3, y + 3, 7, 4, "glassYellow");
  pen(x + 2, y + 3, 1, 2, "glassYellow");
  pen(x + 10, y + 3, 1, 2, "glassYellow");
  pen(x + 4, y + 4, 1, 2, "sunCore");
  pen(x + 5, y + 7, 3, 2, "glassYellow");
  pen(x + 4, y + 9, 5, 3, "wood");
  pen(x + 13, y + 1, 16, 1, "wood");
  medal(pen, x + 14, y, "woodLight", "orange", "churchTrim");
  medal(pen, x + 19, y, "lightGray", "white", "red");
  medal(pen, x + 24, y, "lightGray", "white", "red");
}

export const etecInterior: Interior = {
  room: { width: 200, height: 84, wall: "paper", dado: "wallBlue", floor: "lightGray", floorSpeck: "concreteShade" },
  kind: "lab",
  furniture: [62, 86, 110, 134],
  andreAt: 36,
  dress(pen) {
    chalkboard(pen, 10, 12, 44, 26);
    ribbonWindow(pen, 64, 9, 92, 22);
    achievements(pen, 164, 24);
  },
};
