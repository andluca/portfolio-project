import { describe, expect, it } from "vitest";
import type { PaletteColor, RectOp } from "./draw-op";
import { WORDMARK_DEPTH, wordmark } from "./wordmark";

// Issue 010: André's name as a pixel wordmark, from his 3D block-letter drawing.
// Lime letter faces with a light top edge, red-orange depth toward the bottom left (lighter
// under the letters, deeper on their left sides), and an ink outline around everything.

function pixels(ops: readonly RectOp[]): Map<string, PaletteColor> {
  const map = new Map<string, PaletteColor>();
  for (const op of ops)
    for (let dx = 0; dx < op.width; dx++)
      for (let dy = 0; dy < op.height; dy++) map.set(`${op.x + dx},${op.y + dy}`, op.color);
  return map;
}

// "L" is the easiest letter to reason about: a stem down the left and a bar along the bottom.
// The art hugs what is drawn, so its face sits one outline pixel plus the depth to the right and
// one outline pixel down.
const ACCENT_ROOM = 4;
const faceX = (x: number) => x + WORDMARK_DEPTH + 1;
const faceY = (y: number) => y + 1;

describe("wordmark", () => {
  describe("a single letter", () => {
    const art = pixels(wordmark(["L"]).ops);

    it("lights the top edge of the letter face and fills the rest in lime", () => {
      expect(art.get(`${faceX(0)},${faceY(0)}`)).toBe("limeLight");
      expect(art.get(`${faceX(0)},${faceY(1)}`)).toBe("lime");
      expect(art.get(`${faceX(8)},${faceY(10)}`)).toBe("limeLight");
      expect(art.get(`${faceX(8)},${faceY(11)}`)).toBe("lime");
    });

    it("extrudes the depth toward the bottom left, lighter under the letter", () => {
      for (let step = 1; step <= WORDMARK_DEPTH; step++)
        expect(art.get(`${faceX(6) - step},${faceY(11) + step}`)).toBe("redOrange");
    });

    it("shades the depth on the letter's left side deeper", () => {
      expect(art.get(`${faceX(0) - 1},${faceY(5) + 1}`)).toBe("redOrangeDeep");
    });

    it("rings every colored pixel with the ink outline", () => {
      for (const [key, color] of art) {
        if (color === "ink") continue;
        const [x, y] = key.split(",").map(Number);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]])
          expect(art.has(`${x + dx},${y + dy}`), `neighbor of ${key}`).toBe(true);
      }
      expect(art.get(`${faceX(0)},${faceY(0) - 1}`)).toBe("ink");
    });

    it("starts the art at the top-left corner", () => {
      const { ops, width, height } = wordmark(["L"]);
      expect(Math.min(...ops.map((op) => op.x))).toBe(0);
      expect(Math.min(...ops.map((op) => op.y))).toBe(0);
      expect(Math.max(...ops.map((op) => op.x + op.width))).toBe(width);
      expect(Math.max(...ops.map((op) => op.y + op.height))).toBe(height);
    });
  });

  it("puts an accent above É", () => {
    const plain = wordmark(["E"]);
    const accented = wordmark(["É"]);
    expect(accented.height).toBe(plain.height + ACCENT_ROOM);
    expect(accented.width).toBe(plain.width);
    expect(pixels(accented.ops).get(`${faceX(5)},${faceY(0)}`)).toBe("limeLight");
  });

  it("stacks lines, as wide as the widest", () => {
    const first = wordmark(["ANDRÉ"]);
    const second = wordmark(["LUCAS"]);
    const both = wordmark(["ANDRÉ", "LUCAS"]);
    expect(both.width).toBe(Math.max(first.width, second.width));
    expect(both.height).toBeGreaterThan(first.height + second.height - 2 * (WORDMARK_DEPTH + ACCENT_ROOM + 2));
  });

  it("refuses a letter it has no glyph for", () => {
    expect(() => wordmark(["Q"])).toThrow(/Q/);
  });
});
