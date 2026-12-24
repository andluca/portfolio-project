import type { PaletteColor } from "../draw-op";
import type { Interior } from "../interior";
import { imperialPalm, type Pen } from "../places/kit";
import { defineBuilding } from "./building";

/**
 * Unicamp, drawn after André's photos and plan (issue 010, 2026-12-23): the UNICAMP plate on its
 * flowerbed, and the Ciclo Básico 1 whole: two round buildings side by side, brick below, concrete
 * and white slabs above, seen a little from above so their roofs show the plan (six rooms around a
 * hexagon). The passage where they meet is the way in. Reached, the galleries and the lamps under
 * the slabs light up, as they do at night. Inside, one of its lecture halls.
 */

/** The open passage between the two buildings: there's no door, he walks in. */
const PASSAGE = { width: 20, height: 20 };

/** Each round building: its radius, and how far its center is from the passage's. */
const RADIUS = 46;
const CENTER = RADIUS + PASSAGE.width / 2 + 1;
/** Rows its bands dip in front, and its roof's far rim rises: how much it's seen from above. */
const DIP = 6;
const ROOF = 9;

/** The courses from the ground up, each one's top row at the building's sides (they dip in front). */
const COURSES = [
  { name: "steps", top: 8 },
  { name: "brick", top: 29 },
  { name: "slab", top: 33 },
  { name: "parapet", top: 43 },
  { name: "gallery", top: 53 },
  { name: "slab", top: 57 },
  { name: "parapet", top: 64 },
] as const;
const RIM = 64;
/** Degrees between the posts around the wall: evenly spaced, so they bunch up toward the sides. */
const POST_STEP = 15;
/** Students along the galleries, by day and by night: how far around from the front, in degrees. */
const STUDENTS: readonly (readonly [number, PaletteColor])[] = [[-52, "churchTrim"], [-24, "red"], [-18, "glassYellow"], [9, "tee"], [38, "ipePink"], [56, "white"]];

/** One round building, column by column: `u` runs from -1 at its left side to 1 at its right. */
function drum(pen: Pen, center: number, base: number, isLit: boolean): void {
  let post = NaN;
  for (let column = -RADIUS; column < RADIUS; column++) {
    const u = (column + 0.5) / RADIUS;
    const x = center + column;
    const front = Math.sqrt(1 - u * u);
    const dip = Math.round(DIP * front);
    const isSide = Math.abs(u) > 0.9;
    const angle = Math.floor((Math.asin(u) * 180) / Math.PI / POST_STEP);
    const isPost = angle !== post && column > -RADIUS;
    post = angle;

    // the roof, its far rim
    const rise = Math.round(ROOF * front);
    pen(x, base - RIM - rise, 1, rise + dip, "basicoConcrete");
    pen(x, base - RIM - rise, 1, 1, "basicoConcreteShade");

    let bottom = base;
    for (const { name, top } of COURSES) {
      const y = base - top + dip;
      const height = bottom - y;
      if (name === "steps") {
        pen(x, y, 1, height, isSide ? "concreteShade" : "concrete");
        pen(x, y + 1, 1, 1, "concreteShade");
      } else if (name === "brick") {
        pen(x, y, 1, height, isSide ? "basicoBrickDark" : "basicoBrick");
        if (!isSide) for (let row = y + 4 + (Math.abs(column) % 6 < 3 ? 0 : 2); row < bottom - 1; row += 4) pen(x, row, 1, 1, "basicoBrickDark");
        // the lamps under the slab, washing the top of the wall
        if (isLit) pen(x, y, 1, 2, "glassYellow");
        if (isLit) pen(x, y + 2, 1, 2, "amber");
        // a column standing free in front, two wide
        if (isPost) pen(x, y, 2, height, "slab");
      } else if (name === "slab") {
        pen(x, y, 1, height, isSide ? "concreteShade" : "slab");
        pen(x, bottom - 1, 1, 1, "concreteShade");
      } else if (name === "parapet") {
        // cast in panels, a joint between them
        pen(x, y, 1, height, isSide || isPost ? "basicoConcreteShade" : "basicoConcrete");
        pen(x, y, 1, 1, isSide ? "basicoConcreteShade" : "castleShade");
      } else {
        pen(x, y, 1, height, isLit ? "amber" : "window");
        if (isLit) pen(x, y, 1, 1, "glassYellow");
        if (isPost) pen(x, y, 1, height, "basicoConcrete");
      }
      bottom = y;
    }
  }
  for (const [degrees, shirt] of STUDENTS) {
    const u = Math.sin((degrees * Math.PI) / 180);
    const [x, floor] = [Math.round(center + u * RADIUS), base - 43 + Math.round(DIP * Math.sqrt(1 - u * u))];
    pen(x, floor - 5, 2, 2, "hair");
    pen(x, floor - 3, 2, 3, shirt);
  }
  roofPlan(pen, center, base - RIM);
}

/** The plan on the roof, flattened by the view: six walls out from a white hexagon. */
function roofPlan(pen: Pen, center: number, middle: number): void {
  for (const degrees of [0, 60, 120, 180, 240, 300]) {
    const [cos, sin] = [Math.cos((degrees * Math.PI) / 180), Math.sin((degrees * Math.PI) / 180)];
    for (let r = 12; r < RADIUS - 3; r++) {
      const y = Math.round(sin * r * ((sin < 0 ? ROOF : DIP) / RADIUS));
      pen(Math.round(center + cos * r), middle + y, 1, 1, "basicoConcreteShade");
    }
  }
  pen(center - 9, middle - 3, 18, 1, "slab");
  pen(center - 12, middle - 2, 24, 3, "slab");
  pen(center - 9, middle + 1, 18, 1, "slab");
  pen(center - 7, middle - 2, 14, 3, "basicoConcreteShade");
}

/** Through the passage: its ceiling, walls and paving running back to the campus, in daylight at the far end. */
function passage(pen: Pen, cx: number, base: number, isLit: boolean): void {
  const { width, height } = PASSAGE;
  const left = cx - width / 2;
  const top = base - height;
  pen(left - 1, top - 1, width + 2, height + 1, "basicoConcreteShade");
  // the walls and the ceiling closing in, a row of lamps on it
  for (let k = 0; k < 6; k++) {
    pen(left + k, top + k, width - k * 2, height - k * 2, k % 3 === 2 ? "basicoConcreteShade" : "basicoConcrete");
    pen(left + k, top + k, width - k * 2, 1, "basicoConcreteShade");
  }
  for (const k of [1, 3]) pen(cx - 2, top + k, 4, 1, isLit ? "glassYellow" : "slab");
  // the far end: sky, the trees, the lawn
  pen(left + 5, top + 5, 10, 9, "skyLow");
  clump(pen, left + 7, top + 10, 2, "tree");
  clump(pen, left + 12, top + 9, 3, "tree");
  clump(pen, left + 12, top + 8, 1, "treeLight");
  pen(left + 5, top + 12, 10, 2, "grass");
  // the brick paving, widening toward us, its joints running back
  for (let row = 14; row < height; row++) {
    const inset = Math.max(0, height - 1 - row);
    pen(left + inset, top + row, width - inset * 2, 1, row % 2 ? "basicoBrickDark" : "basicoBrick");
  }
}

function facade(pen: Pen, cx: number, base: number, isLit: boolean): void {
  // the bridge between the two, set back: its slabs, its concrete, the dark sign over the passage
  const half = PASSAGE.width / 2 + 7;
  pen(cx - half, base - 52, half * 2, 4, "basicoConcreteShade");
  pen(cx - half, base - 48, half * 2, 7, "slab");
  pen(cx - half, base - 41, half * 2, 41, "basicoConcrete");
  pen(cx - half, base - 41, half * 2, 1, "basicoConcreteShade");
  pen(cx - half, base - 24, half * 2, 1, "basicoConcreteShade");
  pen(cx - 9, base - 30, 18, 4, "ink");
  for (let dx = -8; dx < 8; dx += 3) pen(cx + dx, base - 29, 2, 1, isLit ? "glassYellow" : "white");
  passage(pen, cx, base, isLit);
  drum(pen, cx - CENTER, base, isLit);
  drum(pen, cx + CENTER, base, isLit);
}

/** A clipped bush in red flower at a palm's foot. */
function bush(pen: Pen, x: number, base: number): void {
  pen(x - 5, base - 5, 12, 5, "grove");
  pen(x - 4, base - 6, 10, 1, "grove");
  for (const [dx, dy] of [[-4, -3], [-1, -5], [2, -2], [4, -4], [-2, -1], [5, -2]] as const) pen(x + dx, base + dy, 1, 1, "red");
}

/** A round clump of leaves, its rows cut to a circle. */
function clump(pen: Pen, x: number, y: number, radius: number, color: PaletteColor): void {
  for (let row = -radius; row <= radius; row++) {
    const half = Math.round(Math.sqrt(radius * radius - row * row));
    if (half > 0) pen(x - half, y + row, half * 2, 1, color);
  }
}

/** One of the campus's old trees: a thick trunk that forks, a wide crown in clumps, lit from above. */
function campusTree(pen: Pen, x: number, base: number): void {
  pen(x - 2, base - 30, 5, 30, "wood");
  pen(x + 2, base - 30, 1, 30, "groundDark");
  pen(x - 4, base - 2, 9, 2, "wood");
  for (let k = 0; k < 8; k++) {
    pen(x - 3 - k, base - 24 - k, 3, 1, "wood");
    pen(x + 2 + k, base - 22 - k, 3, 1, "wood");
  }
  for (const [dx, up, radius] of [[-15, 37, 9], [15, 36, 9], [0, 40, 13], [-8, 49, 10], [9, 48, 10], [0, 56, 8]] as const) clump(pen, x + dx, base - up, radius, "tree");
  for (const [dx, up, radius] of [[-17, 40, 4], [13, 40, 4], [-9, 52, 5], [8, 51, 5], [0, 59, 4], [-1, 43, 4]] as const) clump(pen, x + dx, base - up, radius, "treeLight");
  for (const [dx, up, radius] of [[-6, 33, 3], [8, 34, 3], [1, 49, 2]] as const) clump(pen, x + dx, base - up, radius, "grove");
}

/** The plate's letters: a real sign, and the stop's name is HTML too, on its card and page (spec §3.6). */
const LETTERS: Readonly<Record<string, readonly string[]>> = {
  U: ["##.##", "##.##", "##.##", "##.##", "##.##", "#####", ".###."],
  N: ["##..##", "###.##", "###.##", "######", "##.###", "##.###", "##..##"],
  I: ["##", "##", "##", "##", "##", "##", "##"],
  C: [".####", "#####", "##...", "##...", "##...", "#####", ".####"],
  A: [".###.", "#####", "##.##", "##.##", "#####", "##.##", "##.##"],
  M: ["##...##", "###.###", "#######", "##.#.##", "##...##", "##...##", "##...##"],
  P: ["####.", "#####", "##.##", "#####", "####.", "##...", "##..."],
};
const PLATE = { width: 71, height: 20, raise: 6 };
const WHEEL_RADIUS = 7;

/** The wheel: dark spokes around a pale hub, three red marks at its foot. */
function wheel(pen: Pen, x: number, y: number): void {
  for (let dy = -WHEEL_RADIUS; dy <= WHEEL_RADIUS; dy++) {
    for (let dx = -WHEEL_RADIUS; dx <= WHEEL_RADIUS; dx++) {
      const distance = Math.hypot(dx, dy);
      const isGap = dx === 0 || dy === 0 || Math.abs(dx) === Math.abs(dy);
      if (distance < 2.5 || distance > WHEEL_RADIUS + 0.3 || isGap) continue;
      const isMark = dy > 3 && distance > 5.6 && (Math.abs(dx) === 2 || (dx > 4 && dy < 5));
      pen(x + dx, y + dy, 1, 1, isMark ? "red" : "ink");
    }
  }
}

function plate(pen: Pen, x: number, base: number): void {
  const top = base - PLATE.raise - PLATE.height;
  for (const post of [x + 14, x + PLATE.width - 18]) pen(post, base - PLATE.raise - 2, 4, PLATE.raise + 2, "castleShade");
  pen(x, top, PLATE.width, PLATE.height, "stone");
  pen(x, top, PLATE.width, 1, "castle");
  pen(x, top + PLATE.height - 1, PLATE.width, 1, "stoneDark");
  pen(x + PLATE.width - 1, top + 1, 1, PLATE.height - 1, "stoneDark");
  wheel(pen, x + 10, top + 9);
  let left = x + 21;
  for (const letter of "UNICAMP") {
    const rows = LETTERS[letter];
    rows.forEach((row, dy) => [...row].forEach((char, dx) => char === "#" && pen(left + dx, top + 6 + dy, 1, 1, "ink")));
    left += rows[0].length + 2;
  }
  // the flowerbed: red soil, long leaves
  pen(x - 2, base - 1, PLATE.width + 4, 1, "ground");
  for (let k = -1; k < PLATE.width + 1; k++) pen(x + k, base - 2 - ((k * 7 + 21) % 5), 1, 2 + ((k * 7 + 21) % 5), k % 3 === 0 ? "grassLight" : "palm");
}

function front(pen: Pen, cx: number, base: number): void {
  campusTree(pen, cx + 126, base);
  for (const [dx, height] of [[-101, 70], [-22, 60], [20, 60], [99, 70]] as const) {
    imperialPalm(pen, cx + dx, height, base);
    bush(pen, cx + dx, base);
  }
  plate(pen, cx - 97, base);
}

// ---- inside: a lecture hall of the Ciclo Básico ----

/** Two green boards, one over the other, in a cream frame, with its chalk tray. */
function boards(pen: Pen, x: number, y: number): void {
  pen(x, y, 30, 38, "castle");
  pen(x, y, 30, 1, "castleShade");
  pen(x + 2, y + 2, 26, 16, "signGreen");
  pen(x + 2, y + 20, 26, 14, "signGreen");
  pen(x + 1, y + 35, 28, 2, "castleShade");
}

/** Chalked on the boards, as shapes: a binary tree, a curve on its axes, lines of a proof. */
function chalk(pen: Pen, x: number, y: number): void {
  for (const [dx, dy] of [[12, 4], [7, 8], [17, 8], [4, 12], [10, 12], [20, 12]] as const) pen(x + dx, y + dy, 2, 2, "white");
  for (const [dx, dy] of [[10, 6], [15, 6], [6, 10], [9, 10], [19, 10]] as const) pen(x + dx, y + dy, 1, 1, "lightGray");
  pen(x + 37, y + 4, 1, 12, "white");
  pen(x + 37, y + 15, 20, 1, "white");
  for (let k = 0; k < 17; k++) pen(x + 39 + k, y + 14 - Math.round((k * k) / 32), 1, 1, "glassYellow");
  for (const [line, length] of [[0, 18], [1, 13], [2, 20], [3, 9]] as const) pen(x + 71, y + 5 + line * 3, length, 1, line === 3 ? "lightGray" : "white");
  for (const [line, length] of [[0, 14], [1, 19], [2, 11]] as const) pen(x + 5, y + 23 + line * 3, length, 1, "white");
}

/** The curved bench at the front: wood, a glass top, a notebook on it. */
function bench(pen: Pen, x: number, stand: number): void {
  pen(x + 2, stand - 11, 44, 11, "woodLight");
  pen(x, stand - 10, 48, 9, "woodLight");
  for (let k = 5; k < 46; k += 9) pen(x + k, stand - 10, 1, 9, "wood");
  pen(x - 1, stand - 13, 50, 2, "screen");
  pen(x - 1, stand - 13, 50, 1, "screenGlow");
  pen(x + 14, stand - 14, 7, 1, "laptopEdge");
  pen(x + 20, stand - 18, 1, 4, "laptopLid");
  pen(x + 34, stand - 14, 5, 1, "white");
}

const interior: Interior = {
  room: { width: 200, height: 84, wall: "paper", dado: "castle", floor: "concrete", floorSpeck: "concreteShade" },
  kind: "auditorium",
  furniture: [2],
  andreAt: 64,
  dress(pen, { stand }) {
    for (const x of [98, 131, 164]) boards(pen, x, 9);
    chalk(pen, 98, 9);
    bench(pen, 136, stand);
    // the handrail down the aisle, on its brackets
    for (let k = 0; k < 66; k++) {
      const y = 20 + Math.round(k * 0.42);
      pen(6 + k, y, 1, 1, "castleShade");
      if (k % 16 === 8) pen(6 + k, y + 1, 1, 2, "castleShade");
    }
    // the projector, hung from the ceiling
    pen(84, 5, 1, 4, "roadDark");
    pen(80, 9, 9, 3, "lightGray");
    pen(88, 10, 1, 1, "screen");
  },
};

export const unicamp = defineBuilding({ facade, door: { passage: PASSAGE.width }, front, interior });
