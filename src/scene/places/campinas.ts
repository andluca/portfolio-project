import type { RectOp } from "../draw-op";
import { bigTree, drawWith, jitter, lake, palm, pingpong, roofBand, tower, treeClump, type Pen } from "./kit";

/**
 * Campinas, behind every experience from Unicamp on: a dense, green skyline with its landmarks in
 * walk order — Barão Geraldo and the university, Taquaral's lake with Cabral's caravel and the
 * planetarium, downtown with the Palácio dos Jequitibás, the Metropolitan Cathedral, Estação
 * Cultura and the Maria Fumaça, the Bosque dos Jequitibás, the derby's two stadiums, the Castelo
 * water tower, and warehouses toward the highways. Drawn from `from` to `to`; the backdrop scales
 * it down so it sits further away.
 */

/** Cabral's caravel on the Taquaral lake; `bob` lifts it a pixel on the water. */
function caravel(pen: Pen, x: number, base: number, bob: number): void {
  const y = base - 4 - bob;
  pen(x, y - 3, 26, 3, "wood");
  pen(x + 2, y, 22, 1, "wood");
  pen(x - 2, y - 5, 5, 2, "wood");
  pen(x + 22, y - 6, 5, 3, "wood");
  pen(x, y - 4, 26, 1, "woodLight");
  for (const [mx, mh, sw] of [[6, 16, 7], [13, 20, 9], [20, 14, 6]] as const) {
    pen(x + mx, y - 4 - mh, 1, mh, "wood");
    const sy = y - 4 - mh + 3;
    const sh = mh - 6;
    pen(x + mx - Math.floor(sw / 2), sy, sw, sh, "white");
    pen(x + mx, sy + 1, 1, sh - 2, "red");
    pen(x + mx - 2, sy + Math.floor(sh / 2) - 1, 5, 1, "red");
  }
}

function planetarium(pen: Pen, x: number, base: number): void {
  const r = 9;
  for (let dy = 0; dy < r; dy++) {
    const half = Math.round(Math.sqrt(r * r - (r - dy - 0.5) ** 2));
    pen(x + r - half, base - 6 - r + dy, half * 2, 1, "dome");
  }
  pen(x - 1, base - 6, 2 * r + 2, 6, "domeBase");
  pen(x + r - 2, base - 4, 4, 4, "window");
}

function cathedral(pen: Pen, x: number, base: number): void {
  pen(x, base - 26, 40, 26, "stone");
  pen(x, base - 27, 40, 1, "stoneDark");
  for (let k = 3; k < 38; k += 6) {
    pen(x + k, base - 20, 3, 8, "stoneDark");
    pen(x + k + 1, base - 21, 1, 1, "stoneDark");
  }
  pen(x + 14, base - 64, 12, 38, "stone");
  pen(x + 25, base - 64, 1, 38, "stoneDark");
  pen(x + 16, base - 56, 8, 8, "paper");
  pen(x + 19, base - 55, 1, 4, "ink");
  pen(x + 19, base - 52, 3, 1, "ink");
  pen(x + 17, base - 44, 6, 10, "stoneDark");
  for (let r = 0; r < 8; r++) pen(x + 15 + Math.floor(r / 2), base - 72 + r, 10 - Math.floor(r / 2) * 2, 1, "stoneDark");
  pen(x + 19, base - 80, 2, 8, "ink");
  pen(x + 17, base - 77, 6, 1, "ink");
  pen(x + 16, base - 12, 8, 12, "stoneDark");
}

function palacio(pen: Pen, x: number, base: number): void {
  pen(x, base - 84, 22, 84, "slab");
  pen(x + 21, base - 84, 1, 84, "towerShade");
  for (let y = base - 80; y < base - 4; y += 4) pen(x + 1, y, 20, 2, "slabBand");
  pen(x + 4, base - 90, 14, 6, "slab");
  pen(x + 10, base - 98, 1, 8, "ink");
}

function station(pen: Pen, x: number, base: number): void {
  pen(x, base - 16, 64, 16, "brick");
  pen(x, base - 17, 64, 1, "white");
  pen(x, base - 6, 64, 1, "brickDark");
  for (let k = 3; k < 62; k += 6) {
    pen(x + k, base - 13, 3, 6, "paper");
    pen(x + k + 1, base - 14, 1, 1, "paper");
  }
  pen(x + 26, base - 38, 12, 22, "brick");
  pen(x + 26, base - 39, 12, 1, "white");
  pen(x + 28, base - 34, 8, 8, "paper");
  pen(x + 31, base - 33, 1, 4, "ink");
  pen(x + 31, base - 30, 3, 1, "ink");
  for (let r = 0; r < 4; r++) pen(x + 26 + r, base - 43 + r, 12 - r * 2, 1, "brickDark");
}

function rails(pen: Pen, x: number, base: number): void {
  pen(x - 30, base - 1, 130, 1, "roadDark");
}

/** How far the train runs either way along its rails. */
const TRAIN_RUN = 15;
const SMOKE_PUFFS = 3;
const SMOKE_RISE = 12;

/** The Maria Fumaça in front of the station, with puffs of smoke rising from its stack. */
function steamTrain(pen: Pen, x: number, base: number, step: number): void {
  for (let k = 0; k < SMOKE_PUFFS; k++) {
    const age = (step + k * 4) % SMOKE_RISE;
    const size = 2 + Math.floor(age / 4);
    pen(x + 2 - Math.floor(age / 2), base - 15 - age, size, size - 1, age < 4 ? "lightGray" : age < 8 ? "offWhite" : "white");
  }
  pen(x, base - 8, 16, 6, "locomotive");
  pen(x + 2, base - 11, 3, 3, "locomotive");
  pen(x + 1, base - 13, 5, 2, "locomotive");
  pen(x + 12, base - 12, 8, 10, "locomotiveRed");
  pen(x + 13, base - 11, 3, 3, "sun");
  for (const cx of [22, 44]) {
    pen(x + cx, base - 10, 20, 8, "coach");
    pen(x + cx, base - 11, 20, 1, "wood");
    for (let k = 2; k < 18; k += 4) pen(x + cx + k, base - 8, 2, 2, "wallYellow");
  }
  for (let k = 1; k < 64; k += 5) pen(x + k, base - 2, 2, 2, "wheel");
}

/** A bowl in its club's colors, with floodlights at both ends. */
function stadium(pen: Pen, x: number, width: number, stripe: "guarani" | "ink", base: number): void {
  pen(x, base - 10, width, 10, "offWhite");
  pen(x + 3, base - 12, width - 6, 2, "offWhite");
  for (let k = 2; k < width - 2; k += 4) pen(x + k, base - 9, 2, 1, stripe);
  pen(x + 5, base - 6, width - 10, 3, "pitch");
  pen(x, base - 1, width, 1, "towerShade");
  for (const fx of [1, width - 2]) {
    pen(x + fx, base - 28, 1, 18, "ink");
    pen(x + fx - 3, base - 31, 7, 3, "offWhite");
  }
}

/** The Castelo water tower, on its hill. */
function castle(pen: Pen, x: number, base: number): void {
  for (let dx = -20; dx < 34; dx++) {
    const h = Math.round(8 * Math.cos(((dx - 6) / 27) * (Math.PI / 2)));
    if (h > 0) pen(x + dx, base - h, 1, h, "hillMid");
  }
  pen(x, base - 66, 12, 58, "castle");
  pen(x + 11, base - 66, 1, 58, "castleShade");
  pen(x - 2, base - 72, 16, 6, "castle");
  for (let k = 0; k < 16; k += 3) pen(x - 2 + k, base - 74, 2, 2, "castle");
  for (let y = base - 60; y < base - 12; y += 8) pen(x + 5, y, 2, 3, "window");
  pen(x - 2, base - 66, 16, 1, "castleShade");
}

function sheds(pen: Pen, x: number, width: number, base: number): void {
  for (let k = 0; k < width; k += 22) {
    pen(x + k, base - 9, 20, 9, "shed");
    for (let r = 0; r < 20; r += 4) pen(x + k + r, base - 11, 4, 2, "shedRoof");
  }
}

/** A plane coming in to Viracopos. Drawn in the sky, so it isn't scaled with the city. */
export function drawPlane(x: number, y: number): RectOp[] {
  return drawWith((pen) => {
    pen(x, y, 16, 3, "offWhite");
    pen(x + 2, y + 1, 12, 1, "churchTrim");
    pen(x + 14, y, 3, 2, "offWhite");
    pen(x, y - 3, 3, 3, "offWhite");
    pen(x + 6, y + 3, 6, 1, "lightGray");
    pen(x + 5, y - 1, 5, 1, "lightGray");
  });
}

/** Where Campinas' pieces sit, as shares of its stretch. */
const SPOTS = { taquaral: 0.13, station: 0.455, train: 0.46 };

function spotsOf(from: number, to: number) {
  return (share: number) => from + Math.round((to - from) * share);
}

export function drawCampinas(from: number, to: number, base: number): RectOp[] {
  const span = to - from;
  const at = spotsOf(from, to);
  return drawWith((pen) => {
    // the back row: hazy towers along the whole city, taller toward the center
    for (let x = from + 30, k = 0; x < to - 20; k++) {
      const share = (x - from) / span;
      const width = 7 + Math.floor(jitter(k + 600) * 6);
      const height = 20 + Math.floor(jitter(k + 601) * 24) + Math.floor(24 * Math.sin(share * Math.PI));
      tower(pen, x, width, height, k + 600, base, true);
      x += width + 2 + Math.floor(jitter(k + 602) * 6);
    }
    roofBand(pen, from, to, 77, 6, base);
    // Barão Geraldo and the university: low blocks among trees
    for (let k = 0; k < 6; k++) {
      const x = at(0.01) + k * 14;
      pen(x, base - 10, 12, 10, "towerBeige");
      for (let w = 2; w < 11; w += 3) pen(x + w, base - 7, 1, 2, "window");
    }
    for (let k = 0; k < 7; k++) bigTree(pen, at(0) + k * 13 + 4, 14 + (k % 3) * 3, 9, base);
    // Taquaral: the lake, the caravel, the planetarium, palms
    const taquaral = at(SPOTS.taquaral);
    lake(pen, taquaral, 120, base);
    planetarium(pen, taquaral + 96, base);
    for (const dx of [-8, -2, 126, 132]) palm(pen, taquaral + dx, 14 + (dx % 3), base);
    // downtown: dense front towers, the city hall, the cathedral, the station and the steam train
    for (let x = at(0.3), k = 0; x < at(0.52); k++) {
      const width = 8 + Math.floor(jitter(k + 640) * 6);
      tower(pen, x, width, 34 + Math.floor(jitter(k + 641) * 30), k + 640, base);
      x += width + 1;
    }
    palacio(pen, at(0.355), base);
    cathedral(pen, at(0.405), base);
    station(pen, at(SPOTS.station), base);
    rails(pen, at(SPOTS.train), base);
    // Bosque dos Jequitibás: tall old trees
    for (let k = 0; k < 6; k++) bigTree(pen, at(0.535) + k * 9, 24 + (k % 3) * 5, 11, base);
    // the derby: Guarani's green and white, Ponte Preta's black and white
    for (let x = at(0.6), k = 0; x < at(0.78); k++) {
      const width = 8 + Math.floor(jitter(k + 660) * 5);
      tower(pen, x, width, 26 + Math.floor(jitter(k + 661) * 26), k + 660, base);
      x += width + 3;
    }
    stadium(pen, at(0.62), 48, "guarani", base);
    stadium(pen, at(0.71), 48, "ink", base);
    // Castelo: the water tower on its hill
    for (let x = at(0.8), k = 0; x < at(0.94); k++) {
      const width = 8 + Math.floor(jitter(k + 680) * 5);
      tower(pen, x, width, 28 + Math.floor(jitter(k + 681) * 22), k + 680, base);
      x += width + 4;
    }
    castle(pen, at(0.86), base);
    // the outskirts: warehouses toward the highways
    sheds(pen, at(0.95), Math.round(span * 0.05), base);
    // trees everywhere in front, like the photos
    for (let x = from, k = 0; x < to; x += 9, k++) if (jitter(k + 690) < 0.35) treeClump(pen, x, 5, base);
  });
}

/** Campinas' life: the Maria Fumaça running back and forth puffing smoke, and the caravel bobbing. */
export function campinasLife(from: number, to: number, base: number, step: number): RectOp[] {
  const at = spotsOf(from, to);
  return drawWith((pen) => {
    caravel(pen, at(SPOTS.taquaral) + 44, base, step % 12 < 6 ? 0 : 1);
    steamTrain(pen, at(SPOTS.train) - TRAIN_RUN + pingpong(step, 2 * TRAIN_RUN), base, step);
  });
}
