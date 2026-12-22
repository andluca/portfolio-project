import type { PaletteColor, RectOp } from "../draw-op";
import { drawWith, jitter, palm, roofBand, tower, type Pen } from "./kit";

/**
 * São José do Rio Preto, behind ETEC and the TCC: the Represa Municipal (its postcard) with the
 * musical fountain, capybaras and herons; the red-brick Swift complex and its chimney on the shore;
 * the modern ziggurat-like cathedral with its new tower; ipês in bloom; mid-rise towers over red
 * roofs; the highway out. Centered on `center`.
 */

const IPES: readonly (readonly [PaletteColor, PaletteColor])[] = [
  ["glassYellow", "ipeYellowLight"],
  ["ipePink", "ipePinkLight"],
  ["glassPurple", "ipePurpleLight"],
];
const STAINED_GLASS: readonly PaletteColor[] = ["red", "glassYellow", "churchTrim", "glassGreen", "glassPurple"];

function ipe(pen: Pen, x: number, height: number, index: number, base: number): void {
  const [bloom, light] = IPES[index % IPES.length];
  pen(x + 2, base - height + 4, 1, height - 4, "wood");
  pen(x, base - height, 6, 4, bloom);
  pen(x + 1, base - height - 1, 4, 1, bloom);
  pen(x + 1, base - height + 1, 1, 1, light);
}

function swift(pen: Pen, x: number, base: number): void {
  pen(x, base - 14, 30, 14, "swiftBrick");
  pen(x, base - 15, 30, 1, "swiftBrickDark");
  for (let k = 2; k < 28; k += 4) pen(x + k, base - 11, 2, 4, "swiftWindow");
  pen(x + 32, base - 20, 18, 20, "swiftBrick");
  for (let r = 0; r < 4; r++) pen(x + 32 + r, base - 24 + r, 18 - r * 2, 1, "swiftBrickDark");
  for (let k = 35; k < 48; k += 4) pen(x + k, base - 15, 2, 5, "swiftWindow");
  pen(x + 52, base - 12, 22, 12, "swiftBrick");
  pen(x + 52, base - 13, 22, 1, "swiftBrickDark");
  // the 36 m chimney
  pen(x + 26, base - 46, 4, 32, "swiftBrick");
  pen(x + 25, base - 47, 6, 2, "swiftBrickDark");
  pen(x + 27, base - 46, 1, 32, "swiftBrickDark");
}

function cathedral(pen: Pen, x: number, base: number): void {
  pen(x, base - 10, 50, 10, "concrete");
  pen(x + 5, base - 17, 40, 7, "concrete");
  pen(x + 11, base - 23, 28, 6, "concrete");
  pen(x + 17, base - 27, 16, 4, "concrete");
  for (let k = 1; k < 49; k += 2) pen(x + k, base - 8, 1, 3, STAINED_GLASS[(k >> 1) % STAINED_GLASS.length]);
  for (let k = 6; k < 44; k += 2) pen(x + k, base - 15, 1, 2, STAINED_GLASS[(k >> 1) % STAINED_GLASS.length]);
  pen(x + 49, base - 10, 1, 10, "concreteShade");
  // the new tower, with its cross
  pen(x - 8, base - 30, 4, 30, "towerWhite");
  pen(x - 5, base - 30, 1, 30, "concreteShade");
  pen(x - 7, base - 36, 2, 6, "ink");
  pen(x - 9, base - 34, 6, 1, "ink");
}

function capybara(pen: Pen, x: number, y: number): void {
  pen(x, y - 2, 4, 2, "capybara");
  pen(x + 3, y - 3, 2, 2, "capybara");
  pen(x, y, 1, 1, "capybaraDark");
  pen(x + 3, y, 1, 1, "capybaraDark");
}

function heron(pen: Pen, x: number, y: number): void {
  pen(x, y - 3, 1, 3, "white");
  pen(x - 1, y - 4, 2, 1, "white");
  pen(x + 1, y - 4, 1, 1, "glassYellow");
  pen(x, y, 1, 1, "ink");
}

/** The musical fountain's jets over the water. */
function fountain(pen: Pen, x: number, base: number): void {
  [6, 11, 15, 11, 6].forEach((height, i) => {
    pen(x + i * 3, base - 6 - height, 1, height, "fountain");
    pen(x + i * 3 - 1, base - 6 - height, 3, 1, "white");
  });
  pen(x - 2, base - 7, 18, 1, "fountainSpray");
}

function overpass(pen: Pen, x: number, width: number, base: number): void {
  pen(x, base - 9, width, 2, "road");
  pen(x, base - 7, width, 1, "roadDark");
  for (let p = 4; p < width; p += 12) pen(x + p, base - 7, 2, 7, "roadDark");
}

export function drawRioPreto(center: number, base: number): RectOp[] {
  const c = center;
  return drawWith((pen) => {
    // the back: mid-rise towers over a carpet of red roofs
    for (let k = 0; k < 18; k++) {
      const x = c - 140 + k * 15 + Math.floor(jitter(k + 400) * 5);
      tower(pen, x, 6 + Math.floor(jitter(k + 401) * 4), 12 + Math.floor(jitter(k + 402) * 22), k + 400, base, true);
    }
    roofBand(pen, c - 150, c + 150, 11, 4, base);
    for (let k = 0; k < 10; k++) {
      const x = c - 130 + k * 27 + Math.floor(jitter(k + 420) * 8);
      tower(pen, x, 7 + Math.floor(jitter(k + 421) * 3), 16 + Math.floor(jitter(k + 422) * 18), k + 420, base);
    }
    swift(pen, c - 70, base);
    cathedral(pen, c + 60, base);
    // the Represa: the lake, the walking track on its near shore, palms, the fountain, capybaras, herons
    const lakeX = c - 110;
    pen(lakeX, base - 6, 160, 6, "lake");
    pen(lakeX + 2, base - 7, 156, 1, "lake");
    for (const [dx, w] of [[10, 22], [54, 30], [104, 18], [130, 22]] as const) pen(lakeX + dx, base - 4 - (dx % 2), w, 1, "lakeLight");
    pen(lakeX - 6, base - 1, 172, 1, "track");
    fountain(pen, lakeX + 60, base);
    for (const dx of [-4, 20, 96, 150, 166]) palm(pen, lakeX + dx, 12 + (((dx % 4) + 4) % 4), base);
    capybara(pen, lakeX + 30, base - 1);
    capybara(pen, lakeX + 36, base - 1);
    capybara(pen, lakeX + 120, base - 1);
    heron(pen, lakeX + 46, base - 6);
    heron(pen, lakeX + 112, base - 6);
    // ipês in bloom, clear of the lake
    for (let k = 0; k < 14; k++) {
      const x = c - 160 + k * 24 + Math.floor(jitter(k + 440) * 10);
      if (Math.abs(x - (c - 30)) > 84) ipe(pen, x, 9 + (k % 3) * 2, k, base);
    }
    overpass(pen, c + 120, 44, base);
  });
}

/** How far Rio Preto reaches either side of its center. */
export const RIO_PRETO_REACH = 170;
