import { describe, expect, it } from "vitest";
import { rect } from "@/scene/draw-op";
import { palette } from "@/styles/tokens";
import { changedRows, compose, createFrame } from "./frame";

// A frame is composed in memory, one number per art pixel, and only what changed reaches the canvas.

const grid = { artWidth: 6, artHeight: 4 };
/** The frame as the hex colors a screen would show, row by row; "" where nothing was drawn. */
const shown = (pixels: Uint32Array) => {
  const bytes = new Uint8Array(pixels.buffer);
  const hex = Array.from(pixels, (_, i) => (bytes[i * 4 + 3] === 0 ? "" : `#${[0, 1, 2].map((channel) => bytes[i * 4 + channel].toString(16).padStart(2, "0")).join("")}`));
  return Array.from({ length: grid.artHeight }, (_, y) => hex.slice(y * grid.artWidth, (y + 1) * grid.artWidth));
};

describe("compose", () => {
  it("paints each rect in its palette color, later ones over earlier ones", () => {
    const frame = createFrame(grid);
    compose(frame, [rect(0, 0, 6, 4, "skyHigh"), rect(1, 1, 2, 2, "amber")]);

    const { amber, skyHigh: sky } = palette;
    expect(shown(frame.pixels)).toEqual([[sky, sky, sky, sky, sky, sky], [sky, amber, amber, sky, sky, sky], [sky, amber, amber, sky, sky, sky], [sky, sky, sky, sky, sky, sky]]);
  });

  it("clips what runs off any edge, and draws nothing of what lies outside", () => {
    const frame = createFrame(grid);
    compose(frame, [rect(-2, -2, 3, 3, "ink"), rect(5, 3, 9, 9, "amber"), rect(6, 0, 2, 2, "red"), rect(0, 4, 2, 2, "red")]);

    const rows = shown(frame.pixels);
    expect(rows[0][0]).toBe(palette.ink);
    expect(rows[3][5]).toBe(palette.amber);
    expect(rows.flat().filter(Boolean)).toHaveLength(2);
  });
});

describe("changedRows", () => {
  it("spans the rows where a frame differs from the one before, and is nothing when it doesn't", () => {
    const frame = createFrame(grid);
    compose(frame, [rect(0, 0, 6, 4, "skyHigh")]);
    changedRows(frame);

    compose(frame, [rect(0, 0, 6, 4, "skyHigh")]);
    expect(changedRows(frame)).toBeUndefined();

    compose(frame, [rect(0, 0, 6, 4, "skyHigh"), rect(2, 1, 1, 2, "ink")]);
    expect(changedRows(frame)).toEqual({ top: 1, bottom: 3 });
  });

  it("is the whole frame the first time", () => {
    const frame = createFrame(grid);
    compose(frame, [rect(0, 0, 6, 4, "skyHigh")]);

    expect(changedRows(frame)).toEqual({ top: 0, bottom: 4 });
  });
});
