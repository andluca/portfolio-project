import { describe, expect, it } from "vitest";
import { rect } from "./draw-op";
import { spriteOps } from "./sprite";

// Issue 005, step 1. Sprites start as character grids in code (pixel-craft): one character per
// art pixel, "." for transparent, every other character mapped to a palette token.

describe("spriteOps", () => {
  it("places each pixel at the sprite's position, skipping transparent ones", () => {
    const grid = ["a.", ".b"];

    expect(spriteOps(grid, { a: "ink", b: "amber" }, 10, 20)).toEqual([rect(10, 20, 1, 1, "ink"), rect(11, 21, 1, 1, "amber")]);
  });

  it("merges a horizontal run of the same color into one rect", () => {
    expect(spriteOps(["aaab"], { a: "ink", b: "paper" }, 0, 0)).toEqual([rect(0, 0, 3, 1, "ink"), rect(3, 0, 1, 1, "paper")]);
  });

  it("mirrors the sprite horizontally when it faces left", () => {
    const grid = ["ab.", "..a"];

    expect(spriteOps(grid, { a: "ink", b: "amber" }, 0, 0, { facing: "left" })).toEqual([
      rect(1, 0, 1, 1, "amber"),
      rect(2, 0, 1, 1, "ink"),
      rect(0, 1, 1, 1, "ink"),
    ]);
  });

  it("fails loudly on a character with no color, instead of drawing nothing", () => {
    expect(() => spriteOps(["x"], {}, 0, 0)).toThrow(/"x"/);
  });
});
