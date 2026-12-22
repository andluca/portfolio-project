import type { PaletteColor, RectOp } from "./draw-op";
import { spriteOps, type SpriteColors, type SpriteGrid } from "./sprite";

/**
 * André's name as pixel art, after his 3D block-letter drawing (issue 010). The letters are a
 * face, extruded toward the bottom left, then outlined. It is drawn as HTML (an SVG of rects),
 * never on the canvas, and the name stays real text beside it.
 */

/** How many art pixels the letters are extruded. */
export const WORDMARK_DEPTH = 5;

const CAP_HEIGHT = 12;
/** Rows above the caps that an accent takes. */
const ACCENT_ROOM = 4;
const LETTER_GAP = 3;
const WORD_GAP = 6;
const LINE_PITCH = CAP_HEIGHT + WORDMARK_DEPTH + ACCENT_ROOM;

const GLYPHS: Readonly<Record<string, SpriteGrid>> = {
  A: [".....##.....", "....####....", "....####....", "...######...", "...##..##...", "..###..###..", "..###..###..", ".##########.", ".##########.", "###......###", "###......###", "###......###"],
  C: [".#########", "##########", "####......", "###.......", "###.......", "###.......", "###.......", "###.......", "###.......", "####......", "##########", ".#########"],
  D: ["########..", "#########.", "###...####", "###....###", "###....###", "###....###", "###....###", "###....###", "###....###", "###...####", "#########.", "########.."],
  E: ["#########", "#########", "###......", "###......", "###......", "########.", "########.", "###......", "###......", "###......", "#########", "#########"],
  L: ["###......", "###......", "###......", "###......", "###......", "###......", "###......", "###......", "###......", "###......", "#########", "#########"],
  N: ["####...###", "####...###", "#####..###", "#####..###", "###.##.###", "###.##.###", "###..#####", "###..#####", "###...####", "###...####", "###....###", "###....###"],
  R: ["########..", "#########.", "###...####", "###....###", "###...####", "#########.", "########..", "###..###..", "###...###.", "###...###.", "###....###", "###....###"],
  S: [".#########", "##########", "###.......", "###.......", "###.......", "#########.", ".#########", ".......###", ".......###", ".......###", "##########", "#########."],
  U: ["###....###", "###....###", "###....###", "###....###", "###....###", "###....###", "###....###", "###....###", "###....###", "####..####", "##########", ".########."],
};

/** Accented letters: the base glyph plus a slanted block above it, as in the drawing. */
const ACCENTED: Readonly<Record<string, string>> = { É: "E" };
const ACUTE: SpriteGrid = ["...###", "..###.", ".###.."];
const ACUTE_X = 2;

/** How far around a face pixel the shading looks to tell a left side from a bottom one. */
const EDGE_WINDOW = 2;
/** Leans 45° edges toward the lighter, bottom shade, so diagonal strokes don't flicker. */
const LEFT_SIDE_BIAS = 3;

type Pixels = Map<string, PaletteColor>;

const at = (x: number, y: number) => `${x},${y}`;
const coords = (key: string) => key.split(",").map(Number) as [number, number];

export type Wordmark = { ops: RectOp[]; width: number; height: number };

/** The name's lines, top to bottom, as rect ops starting at (0, 0). */
export function wordmark(lines: readonly string[]): Wordmark {
  const face = letterFaces(lines);
  const art: Pixels = new Map();
  for (const key of face) {
    const [x, y] = coords(key);
    for (let step = 1; step <= WORDMARK_DEPTH; step++) {
      const depth = at(x - step, y + step);
      if (!face.has(depth)) art.set(depth, depthShade(face, x - step, y + step));
    }
  }
  for (const key of face) {
    const [x, y] = coords(key);
    art.set(key, face.has(at(x, y - 1)) ? "lime" : "limeLight");
  }
  outline(art);
  return toOps(art);
}

function letterFaces(lines: readonly string[]): Set<string> {
  const face = new Set<string>();
  const stamp = (grid: SpriteGrid, left: number, top: number) =>
    grid.forEach((row, y) => [...row].forEach((c, x) => c === "#" && face.add(at(left + x, top + y))));
  lines.forEach((line, index) => {
    const top = ACCENT_ROOM + index * LINE_PITCH;
    let left = 0;
    for (const letter of line) {
      if (letter === " ") {
        left += WORD_GAP;
        continue;
      }
      const glyph = GLYPHS[ACCENTED[letter] ?? letter];
      if (!glyph) throw new Error(`the wordmark has no glyph for "${letter}"`);
      stamp(glyph, left, top);
      if (ACCENTED[letter]) stamp(ACUTE, left + ACUTE_X, top - ACCENT_ROOM);
      left += glyph[0].length + LETTER_GAP;
    }
  });
  return face;
}

/**
 * Which side of the block a depth pixel shows: follow it back to the letter face and read which
 * way the edge there faces. Left sides get the deep shade, bottoms the lighter one.
 */
function depthShade(face: Set<string>, x: number, y: number): PaletteColor {
  let [hx, hy] = [x + 1, y - 1];
  while (!face.has(at(hx, hy))) [hx, hy] = [hx + 1, hy - 1];
  let outX = 0;
  let outY = 0;
  for (let dy = -EDGE_WINDOW; dy <= EDGE_WINDOW; dy++)
    for (let dx = -EDGE_WINDOW; dx <= EDGE_WINDOW; dx++)
      if (!face.has(at(hx + dx, hy + dy))) {
        outX += dx;
        outY += dy;
      }
  return -outX > outY + LEFT_SIDE_BIAS ? "redOrangeDeep" : "redOrange";
}

/** The 3×3 block around a pixel: its own spot is already set, so only the eight around it can fill. */
const AROUND = [-1, 0, 1].flatMap((dy) => [-1, 0, 1].map((dx) => [dx, dy] as const));

function outline(art: Pixels): void {
  for (const key of [...art.keys()]) {
    const [x, y] = coords(key);
    for (const [dx, dy] of AROUND) if (!art.has(at(x + dx, y + dy))) art.set(at(x + dx, y + dy), "ink");
  }
}

/** Each shade as a sprite character, so the finished art goes through `spriteOps` and its run merging. */
const SHADES = { g: "lime", G: "limeLight", o: "redOrange", O: "redOrangeDeep", k: "ink" } as const satisfies SpriteColors;
const CHAR_OF = new Map<PaletteColor, string>(Object.entries(SHADES).map(([char, color]) => [color, char]));

function toOps(art: Pixels): Wordmark {
  const points = [...art.keys()].map(coords);
  const left = Math.min(...points.map(([x]) => x));
  const top = Math.min(...points.map(([, y]) => y));
  const width = Math.max(...points.map(([x]) => x)) - left + 1;
  const height = Math.max(...points.map(([, y]) => y)) - top + 1;
  const grid = Array.from({ length: height }, (_, row) =>
    Array.from({ length: width }, (_, col) => {
      const color = art.get(at(left + col, top + row));
      return color ? CHAR_OF.get(color) : ".";
    }).join(""),
  );
  return { ops: spriteOps(grid, SHADES, 0, 0), width, height };
}
