import type { PaletteColor, RectOp } from "../draw-op";
import { along, drawWith, jitter, palm, roofBand, tower, type Pen } from "./kit";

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

/** A capybara on the shore; `isGrazing` lowers its head. */
function capybara(pen: Pen, x: number, y: number, isGrazing: boolean): void {
  pen(x, y - 2, 4, 2, "capybara");
  pen(x + 3, y - (isGrazing ? 2 : 3), 2, 2, "capybara");
  pen(x, y, 1, 1, "capybaraDark");
  pen(x + 3, y, 1, 1, "capybaraDark");
}

function heron(pen: Pen, x: number, y: number): void {
  pen(x, y - 3, 1, 3, "white");
  pen(x - 1, y - 4, 2, 1, "white");
  pen(x + 1, y - 4, 1, 1, "glassYellow");
  pen(x, y, 1, 1, "ink");
}

const JETS = [6, 11, 15, 11, 6];
/** How far each jet drops below its full height, step by step: the fountain's music. */
const JET_WAVE = [0, 1, 2, 3, 4, 3, 2, 1];
/** Even at the bottom of the wave, a jet still shows. */
const MIN_JET = 2;

/** The musical fountain's jets over the water, rising and falling in a wave. */
function fountain(pen: Pen, x: number, base: number, step: number): void {
  JETS.forEach((full, i) => {
    const height = Math.max(MIN_JET, full - 2 * JET_WAVE[(step + i) % JET_WAVE.length] + 2);
    pen(x + i * 3, base - 6 - height, 1, height, "fountain");
    pen(x + i * 3 - 1, base - 6 - height, 3, 1, "white");
  });
  pen(x - 2, base - 7, 18, 1, "fountainSpray");
}

const SHIRTS = ["red", "churchTrim", "glassYellow", "glassGreen"] as const;
/** The walkable stretch of the track, and how long a walker takes to go round it. */
const TRACK = { offset: -4, length: 150, period: 300 };

/** Someone walking the track, legs swapping every other step. */
function walker(pen: Pen, x: number, base: number, shirt: (typeof SHIRTS)[number], step: number): void {
  pen(x, base - 5, 1, 1, "paper");
  pen(x, base - 4, 1, 2, shirt);
  pen(x + (step % 4 < 2 ? 0 : 1), base - 2, 1, 1, "ink");
}

const OVERPASS = { at: 120, width: 44 };
const CAR = { width: 5, colors: ["red", "paper"] as const };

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
    for (const dx of [-4, 20, 96, 150, 166]) palm(pen, lakeX + dx, 12 + (((dx % 4) + 4) % 4), base);
    heron(pen, lakeX + 46, base - 6);
    heron(pen, lakeX + 112, base - 6);
    // ipês in bloom, clear of the lake
    for (let k = 0; k < 14; k++) {
      const x = c - 160 + k * 24 + Math.floor(jitter(k + 440) * 10);
      if (Math.abs(x - (c - 30)) > 84) ipe(pen, x, 9 + (k % 3) * 2, k, base);
    }
    overpass(pen, c + OVERPASS.at, OVERPASS.width, base);
  });
}


/** Rio Preto's life: the fountain's wave, people walking the track, capybaras grazing, cars on the overpass. */
export function rioPretoLife(center: number, base: number, step: number): RectOp[] {
  const lakeX = center - 110;
  return drawWith((pen) => {
    fountain(pen, lakeX + 60, base, step);
    SHIRTS.forEach((shirt, k) => {
      const distance = along(step, TRACK.period, TRACK.length, k / SHIRTS.length);
      walker(pen, lakeX + TRACK.offset + (k % 2 ? TRACK.length - 1 - distance : distance), base, shirt, step);
    });
    [30, 36, 120].forEach((dx, k) => capybara(pen, lakeX + dx, base - 1, (step + k * 5) % 20 < 4));
    CAR.colors.forEach((color, k) => {
      const x = center + OVERPASS.at + along(step, 150, OVERPASS.width - CAR.width, k / 2);
      pen(x, base - 11, CAR.width, 2, color);
    });
  });
}

/** How far Rio Preto reaches either side of its center. */
export const RIO_PRETO_REACH = 170;
