import type { Building } from "./buildings";
import type { RectOp } from "./draw-op";
import { GROUND_DEPTH, type Grid } from "./layer";
import { visibleRuns } from "./svg-paths";
import { BANNER_VIEW, createWorld, walkView } from "./world";

/**
 * The world as a still picture, for the image a shared link shows (spec §2.2). It's wider than a
 * screen, so it's drawn at the engine's height and only `SHARE_ROWS` of it are shown.
 */
const GRID: Grid = { artWidth: 400, artHeight: 270 };
export const SHARE_ROWS = 210;
export const SHARE_COLUMNS = GRID.artWidth;
/** Where a stop stands, in columns from the left: right of the middle, the text beside it. */
const STOP_COLUMN = 268;
/** Rows of soil under the ground line: enough for the foundations and the fossils, the rest is sky for the text. */
const SOIL = 36;

/** The rows ending `below` rows above the drawing's bottom. */
const shown = (ops: readonly RectOp[], below = 0): RectOp[] => {
  const top = GRID.artHeight - below - SHARE_ROWS;
  return visibleRuns(ops, GRID).flatMap((op) => (op.y < top || op.y >= top + SHARE_ROWS ? [] : [{ ...op, y: op.y - top }]));
};

/** The banner: the hometown, and André on his hill. */
export function bannerPicture(buildings: readonly Building[]): RectOp[] {
  return shown(createWorld(buildings).draw(GRID, 0, BANNER_VIEW));
}

/** A stop on the walk, lit, with André there. */
export function stopPicture(buildings: readonly Building[], id: string): RectOp[] {
  const x = buildings.find((building) => building.id === id)?.x ?? 0;
  const { camera, walker } = walkView(GRID, { x, mode: "arrived", facing: "right" });
  return shown(createWorld(buildings).draw(GRID, 0, { camera: { ...camera, x: x - STOP_COLUMN }, walker }), GROUND_DEPTH - SOIL);
}
