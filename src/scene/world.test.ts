import { describe, expect, it } from "vitest";
import { walkStops } from "@/domain/stops";
import { FIRST_STOP_X, placeStops, STOP_SPACING } from "@/domain/world";
import { palette } from "@/styles/tokens";
import { drawWalker, WALK_STEP_MS } from "./avatar";
import { drawBannerProps } from "./banner-props";
import { buildingsFrom } from "./buildings";
import { LIFE_STEP_MS } from "./places/kit";
import { layerFrame, type Grid, type Walker, type WorldView } from "./layer";
import { paintGrid } from "./testing";
import { goingInAt, GOING_IN_FRAME_MS, GOING_IN_MS } from "./going-in";
import { walkLineLayer } from "./walk-line";
import { BANNER_VIEW, createWorld, walkView } from "./world";

const buildings = buildingsFrom(placeStops(walkStops));
const { layers: WORLD_LAYERS, draw: drawWorld, scene: worldScene } = createWorld(buildings);
const drawWalkLine = walkLineLayer(buildings).draw;

/** The camera at walk height at the world's origin, with no walker yet. */
const WALK_VIEW: WorldView = { camera: { x: 0, y: 0 } };
/** Mid-walk, between the fourth and fifth stops, at a fractional x as scrolling produces. */
const midWalk = (grid: Grid) => walkView(grid, { x: FIRST_STOP_X + 4 * STOP_SPACING + 10.4, mode: "walking", facing: "left" });

// Issue 005, step 2. The banner and the walk are one world seen from different camera positions.

const layouts = [
  { name: "1080p", artWidth: 480, artHeight: 270 },
  { name: "MacBook (extra sky)", artWidth: 480, artHeight: 300 },
  { name: "capped (337 rows)", artWidth: 640, artHeight: 337 },
  { name: "phone", artWidth: 130, artHeight: 281 },
  { name: "ultrawide", artWidth: 640, artHeight: 270 },
];

const views: [string, (grid: Grid) => WorldView][] = [
  ["banner", () => BANNER_VIEW],
  ["walk height", () => WALK_VIEW],
  ["mid-walk", midWalk],
];

/** The soil: red ground with darker clods, and the fossils in it (a giant's neck runs off its bottom). */
const EARTH = new Set(["ground", "groundDark", "bone", "boneShade"]);

/** Rows of soil stacked on the bottom row of a column. */
function earthRows(grid: ReturnType<typeof paintGrid>, x: number): number {
  let rows = 0;
  while (rows < grid.length && EARTH.has(grid[grid.length - 1 - rows][x] ?? "")) rows++;
  return rows;
}

describe("drawWorld", () => {
  describe.each(layouts)("on a $name grid", (layout) => {
    it.each(views)("paints every art pixel, in whole pixels and palette colors (%s view)", (_, viewFor) => {
      const ops = drawWorld(layout, 0, viewFor(layout));

      for (const op of ops) {
        expect([op.x, op.y, op.width, op.height].every(Number.isInteger)).toBe(true);
        expect(op.width).toBeGreaterThan(0);
        expect(op.height).toBeGreaterThan(0);
        expect(palette).toHaveProperty(op.color);
      }
      expect(paintGrid(ops, layout).flat().every((color) => color !== undefined)).toBe(true);
    });

    it.each(views)("keeps the soil along the whole bottom row (%s view)", (_, viewFor) => {
      const grid = paintGrid(drawWorld(layout, 0, viewFor(layout)), layout);

      expect(grid[layout.artHeight - 1].every((color) => EARTH.has(color ?? ""))).toBe(true);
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

    // Pixel-craft: the camera snaps to whole art pixels before any layer moves, so a slow layer
    // never steps while the ground holds still.
    it("snaps the camera before the layers move: a camera a fraction away draws the same world", () => {
      expect(drawWorld(layout, 0, { camera: { x: 10.7, y: 0.3 } })).toEqual(drawWorld(layout, 0, { camera: { x: 10.9, y: -0.2 } }));
    });

    it.each(WORLD_LAYERS)("slides the $name layer by its factor, in whole art pixels", ({ draw, factor }) => {
      const still = paintGrid(draw(layerFrame(layout, 0, { camera: { x: 0, y: 0 } }, factor)), layout);
      const movedOps = draw(layerFrame(layout, 0, { camera: { x: cameraX, y: 0 } }, factor));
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
      const still = paintGrid(draw(layerFrame(layout, 0, { camera: { x: 0, y: 0 } }, factor)), layout);
      const raised = paintGrid(draw(layerFrame(layout, 0, { camera: { x: 0, y: cameraY } }, factor)), layout);
      const drop = -Math.round(cameraY * factor);

      for (let y = 0; y + drop < layout.artHeight; y++) {
        expect(raised[y + drop]).toEqual(still[y]);
      }
    });
  });

  describe("banner props on narrow screens", () => {
    it.each([120, 130, 480])("keep the hill and avatar inside a %i-column grid", (artWidth) => {
      const frame = layerFrame({ artWidth, artHeight: 281 }, 0, BANNER_VIEW, 1);

      for (const op of drawBannerProps(frame)) {
        expect(op.x).toBeGreaterThanOrEqual(0);
        expect(op.x + op.width).toBeLessThanOrEqual(artWidth);
        expect(op.y).toBeGreaterThanOrEqual(0);
      }
    });
  });
});

describe("the walk", () => {
  const grid = { artWidth: 480, artHeight: 270 };
  const walker: Walker = { x: FIRST_STOP_X + 200, mode: "idle", facing: "right" };

  it("keeps the walker at the left third of the screen", () => {
    const ops = drawWalker(layerFrame(grid, 0, walkView(grid, walker), 1));
    const center = (Math.min(...ops.map((op) => op.x)) + Math.max(...ops.map((op) => op.x + op.width))) / 2;

    expect(Math.abs(center - grid.artWidth / 3)).toBeLessThanOrEqual(1);
  });

  it("fills the line amber up to the walker, and leaves it dim ahead", () => {
    const frame = layerFrame(grid, 0, walkView(grid, walker), 1);
    const line = paintGrid(drawWalkLine(frame), grid)[frame.horizon];
    const walkerColumn = walker.x - frame.left;

    expect(line[walkerColumn - 1]).toBe("amber");
    expect(line[walkerColumn + 1]).toBe("muted");
    expect(line.slice(walkerColumn + 1).every((color) => color === "muted")).toBe(true);
  });

  it("leaves the line dim in the banner, before the walk begins", () => {
    const frame = layerFrame(grid, 0, { camera: { x: FIRST_STOP_X - 100, y: 0 } }, 1);

    expect(drawWalkLine(frame).some((op) => op.color === "amber")).toBe(false);
  });

  it("empties the banner hill once the walk begins: the avatar has stood up", () => {
    const view = { camera: { x: 0, y: 0 }, walker };
    const sitting = drawBannerProps(layerFrame(grid, 0, { camera: { x: 0, y: 0 } }, 1));
    const empty = drawBannerProps(layerFrame(grid, 0, view, 1));

    expect(sitting.some((op) => op.color === "skin")).toBe(true);
    expect(empty.some((op) => op.color === "skin")).toBe(false);
  });
});

// Issue 010, getting in (spec §3.6): the walk plays the door, the shadow and the blocks.
describe("going in", () => {
  const grid = { artWidth: 480, artHeight: 270 };
  const etec = buildings.find((building) => building.id === "etec")!;
  const at = (elapsed: number): WorldView => ({ ...walkView(grid, { x: etec.x, mode: "arrived", facing: "right" }), doorway: { x: etec.x, frame: goingInAt(elapsed) } });
  const painted = (elapsed: number) => paintGrid(drawWorld(grid, 0, at(elapsed)), grid);
  const frameWhen = (test: (frame: ReturnType<typeof goingInAt>) => boolean) => {
    for (let t = 0; t < GOING_IN_MS; t += GOING_IN_FRAME_MS) if (test(goingInAt(t))) return t;
    throw new Error("no such frame");
  };
  const showsSkin = (elapsed: number) => painted(elapsed).flat().includes("skin");

  it("opens the door of the building he goes into", () => {
    expect(painted(frameWhen((frame) => frame.door === 1))).not.toEqual(painted(0));
  });

  it("shows him in the doorway's shadow, then not at all", () => {
    expect(showsSkin(0)).toBe(true);
    expect(showsSkin(frameWhen((frame) => frame.walker === "shadow"))).toBe(false);
    expect(showsSkin(frameWhen((frame) => frame.walker === "gone"))).toBe(false);
  });

  it("ends with the whole screen in ink, over everything", () => {
    expect(painted(GOING_IN_MS).flat().every((color) => color === "ink")).toBe(true);
  });

  it("repaints on every frame of it", () => {
    const layout = { ...grid, scale: 4, backingWidth: 1920, backingHeight: 1080, cssWidth: 1920, cssHeight: 1080, left: 0, top: 0 };
    const scene = worldScene((_, time) => at(time));
    const first = scene(layout, 0);

    expect(scene(layout, GOING_IN_FRAME_MS - 1)).toBe(first);
    expect(scene(layout, GOING_IN_FRAME_MS)).not.toBe(first);
  });
});

describe("worldScene", () => {
  const layout = { artWidth: 480, artHeight: 270, scale: 4, backingWidth: 1920, backingHeight: 1080, cssWidth: 1920, cssHeight: 1080, left: 0, top: 0 };

  it("draws what drawWorld draws for the current view", () => {
    const scene = worldScene(() => BANNER_VIEW);

    expect(scene(layout, 0)).toEqual(drawWorld(layout, 0, BANNER_VIEW));
  });

  it("hands the view the grid, so a view can depend on the screen width", () => {
    const walker = { x: FIRST_STOP_X, mode: "idle" as const, facing: "right" as const };
    const scene = worldScene((grid) => walkView(grid, walker));

    expect(scene(layout, 0)).toEqual(drawWorld(layout, 0, walkView(layout, walker)));
  });

  it("hands back the same ops for a camera a fraction away, so a slow scroll repaints only when the art moves", () => {
    let x = 10.7;
    const scene = worldScene(() => ({ camera: { x, y: 0 } }));
    const first = scene(layout, 0);
    x = 10.9;

    expect(scene(layout, 0)).toBe(first);
  });

  it("hands back the same ops within a life step, so the canvas can skip the frame", () => {
    const scene = worldScene(() => BANNER_VIEW);

    expect(scene(layout, LIFE_STEP_MS + 16)).toBe(scene(layout, 2 * LIFE_STEP_MS - 1));
  });

  // Issue 010: the cities are alive, so the scene moves on once per life step even when the camera is still.
  it("moves the life on every step: kids, walkers, the train, the cars", () => {
    const banner = worldScene(() => BANNER_VIEW);
    const walk = worldScene((grid) => walkView(grid, { x: FIRST_STOP_X, mode: "idle", facing: "right" }));

    expect(banner(layout, 5 * LIFE_STEP_MS)).not.toEqual(drawWorld(layout, 0, BANNER_VIEW));
    expect(walk(layout, 5 * LIFE_STEP_MS)).not.toEqual(walk(layout, 0));
  });

  it("redraws when the grid or the camera changes", () => {
    let view = BANNER_VIEW;
    const scene = worldScene(() => view);
    const first = scene(layout, 0);

    expect(scene({ ...layout, artWidth: 500 }, 0)).not.toBe(first);
    view = { camera: { x: 10, y: -30 } };
    expect(scene({ ...layout, artWidth: 500 }, 0)).toEqual(drawWorld({ ...layout, artWidth: 500 }, 0, view));
  });

  it("redraws when the walker moves, turns or changes mode", () => {
    let walker: Walker = { x: FIRST_STOP_X, mode: "idle", facing: "right" };
    const scene = worldScene((grid) => walkView(grid, walker));
    const first = scene(layout, 0);

    walker = { ...walker, x: walker.x + 1 };
    const moved = scene(layout, 0);
    walker = { ...walker, facing: "left" };
    const turned = scene(layout, 0);
    walker = { ...walker, mode: "walking" };

    expect(moved).not.toBe(first);
    expect(turned).not.toBe(moved);
    expect(scene(layout, 0)).not.toBe(turned);
  });

  it("holds an idle walk still within a life step", () => {
    const idle = worldScene((grid) => walkView(grid, { x: FIRST_STOP_X + 2 * STOP_SPACING, mode: "idle", facing: "right" }));

    expect(idle(layout, 0)).toBe(idle(layout, LIFE_STEP_MS - 1));
  });

  it("steps the walk cycle while walking, and holds still while idle", () => {
    const walking = worldScene((grid) => walkView(grid, { x: FIRST_STOP_X, mode: "walking", facing: "right" }));
    const idle = worldScene((grid) => walkView(grid, { x: FIRST_STOP_X, mode: "idle", facing: "right" }));

    // Two moments in the same life step but either side of a walk step.
    const before = WALK_STEP_MS - 1;
    const after = WALK_STEP_MS + 1;
    expect(Math.floor(before / LIFE_STEP_MS)).toBe(Math.floor(after / LIFE_STEP_MS));

    expect(walking(layout, before)).not.toBe(walking(layout, after));
    expect(idle(layout, before)).toBe(idle(layout, after));
  });
});
