import { describe, expect, it } from "vitest";
import { palette } from "@/styles/tokens";
import { BLINK_MS, drawBannerProps } from "./banner-props";
import { paintGrid } from "./testing";
import { layerFrame } from "./layer";
import { BANNER_VIEW, drawWorld, WALK_VIEW, WORLD_LAYERS, worldScene, type WorldView } from "./world";

// Issue 005, step 2. The banner and the walk are one world seen from different camera positions.

const layouts = [
  { name: "1080p", artWidth: 480, artHeight: 270 },
  { name: "MacBook (extra sky)", artWidth: 480, artHeight: 300 },
  { name: "capped (337 rows)", artWidth: 640, artHeight: 337 },
  { name: "phone", artWidth: 130, artHeight: 281 },
  { name: "ultrawide", artWidth: 640, artHeight: 270 },
];

const views: [string, WorldView][] = [
  ["banner", BANNER_VIEW],
  ["walk", WALK_VIEW],
];

/** Rows of ground color stacked on the bottom row of a column. */
function earthRows(grid: ReturnType<typeof paintGrid>, x: number): number {
  let rows = 0;
  while (rows < grid.length && grid[grid.length - 1 - rows][x] === "ground") rows++;
  return rows;
}

describe("drawWorld", () => {
  describe.each(layouts)("on a $name grid", (layout) => {
    it.each(views)("paints every art pixel, in whole pixels and palette colors (%s view)", (_, view) => {
      const ops = drawWorld(layout, 0, view);

      for (const op of ops) {
        expect([op.x, op.y, op.width, op.height].every(Number.isInteger)).toBe(true);
        expect(op.width).toBeGreaterThan(0);
        expect(op.height).toBeGreaterThan(0);
        expect(palette).toHaveProperty(op.color);
      }
      expect(paintGrid(ops, layout).flat().every((color) => color !== undefined)).toBe(true);
    });

    it.each(views)("keeps the ground along the whole bottom row (%s view)", (_, view) => {
      const grid = paintGrid(drawWorld(layout, 0, view), layout);

      expect(grid[layout.artHeight - 1].every((color) => color === "ground")).toBe(true);
    });

    it("sits the ground line lower in the banner than in the walk, so the banner shows more sky", () => {
      const banner = paintGrid(drawWorld(layout, 0, BANNER_VIEW), layout);
      const walk = paintGrid(drawWorld(layout, 0, WALK_VIEW), layout);

      expect(earthRows(banner, 0)).toBeLessThan(earthRows(walk, 0));
    });
  });

  describe("parallax", () => {
    const layout = { artWidth: 480, artHeight: 270 };
    // 45 × a factor is rarely whole, so every layer has to snap its own offset.
    const cameraX = 45;

    it("orders layers from far to near, the nearest moving with the camera", () => {
      const factors = WORLD_LAYERS.map((layer) => layer.factor);

      expect(factors).toEqual([...factors].sort((a, b) => a - b));
      expect(factors.at(-1)).toBe(1);
      expect(factors[0]).toBeLessThan(1);
    });

    it.each(WORLD_LAYERS)("slides the $name layer by its factor, in whole art pixels", ({ draw, factor }) => {
      const still = paintGrid(draw(layerFrame(layout, 0, { x: 0, y: 0 }, factor)), layout);
      const movedOps = draw(layerFrame(layout, 0, { x: cameraX, y: 0 }, factor));
      const moved = paintGrid(movedOps, layout);
      const shift = Math.round(cameraX * factor);

      expect(movedOps.every((op) => [op.x, op.y, op.width, op.height].every(Number.isInteger))).toBe(true);

      for (let y = 0; y < layout.artHeight; y++) {
        expect(moved[y].slice(0, layout.artWidth - shift)).toEqual(still[y].slice(shift));
      }
    });
  });

  describe("vertical parallax", () => {
    const layout = { artWidth: 480, artHeight: 300 };
    // Looking 45 rows higher, as the banner does: every layer drops, distant ones by less.
    const cameraY = -45;

    it.each(WORLD_LAYERS)("drops the $name layer by its factor, all of it together", ({ draw, factor }) => {
      const still = paintGrid(draw(layerFrame(layout, 0, { x: 0, y: 0 }, factor)), layout);
      const raised = paintGrid(draw(layerFrame(layout, 0, { x: 0, y: cameraY }, factor)), layout);
      const drop = -Math.round(cameraY * factor);

      for (let y = 0; y + drop < layout.artHeight; y++) {
        expect(raised[y + drop]).toEqual(still[y]);
      }
    });
  });

  describe("banner props on narrow screens", () => {
    it.each([120, 130, 480])("keep the hill, avatar and fireflies inside a %i-column grid", (artWidth) => {
      const frame = layerFrame({ artWidth, artHeight: 281 }, 0, BANNER_VIEW.camera, 1);

      for (const step of [0, 1, 2, 3]) {
        for (const op of drawBannerProps({ ...frame, time: step * BLINK_MS })) {
          expect(op.x).toBeGreaterThanOrEqual(0);
          expect(op.x + op.width).toBeLessThanOrEqual(artWidth);
          expect(op.y).toBeGreaterThanOrEqual(0);
        }
      }
    });
  });

  describe("fireflies", () => {
    const layout = { artWidth: 480, artHeight: 270 };

    it("blink in steps: the same step always draws the same frame", () => {
      expect(drawWorld(layout, 1000, BANNER_VIEW)).toEqual(drawWorld(layout, 1000, BANNER_VIEW));
      expect(drawWorld(layout, 2 * BLINK_MS, BANNER_VIEW)).toEqual(drawWorld(layout, 3 * BLINK_MS - 1, BANNER_VIEW));
    });

    it("change between steps", () => {
      const frames = [0, 1, 2, 3].map((step) => JSON.stringify(drawWorld(layout, step * BLINK_MS, BANNER_VIEW)));

      expect(new Set(frames).size).toBeGreaterThan(1);
    });
  });
});

describe("worldScene", () => {
  const layout = { artWidth: 480, artHeight: 270, scale: 4, backingWidth: 1920, backingHeight: 1080, cssWidth: 1920, cssHeight: 1080, left: 0, top: 0 };

  it("draws what drawWorld draws for the current view", () => {
    const scene = worldScene(() => BANNER_VIEW);

    expect(scene(layout, 0)).toEqual(drawWorld(layout, 0, BANNER_VIEW));
  });

  it("hands back the same ops while nothing visible changes, so the canvas can skip the frame", () => {
    const scene = worldScene(() => BANNER_VIEW);

    expect(scene(layout, BLINK_MS + 16)).toBe(scene(layout, BLINK_MS + 300));
  });

  it("redraws when the blink step, the grid or the camera changes", () => {
    let view = BANNER_VIEW;
    const scene = worldScene(() => view);
    const first = scene(layout, 0);

    expect(scene(layout, BLINK_MS)).not.toBe(first);
    expect(scene({ ...layout, artWidth: 500 }, BLINK_MS)).not.toBe(first);
    view = { camera: { x: 10, y: -30 } };
    expect(scene({ ...layout, artWidth: 500 }, BLINK_MS)).toEqual(drawWorld({ ...layout, artWidth: 500 }, BLINK_MS, view));
  });
});
