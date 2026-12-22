import type { PixelLayout } from "@/domain/pixel-scale";
import { EMPHASES } from "@/content/schema";
import { BUILDING_KINDS, drawStop } from "./buildings";
import { rect, type DrawOp } from "./draw-op";

/** Columns between buildings on a shelf. */
const SLOT = 78;
const FIRST_SLOT = 40;
/** The catalog's width in art pixels; its page is sized so the grid is exactly this wide. */
export const CATALOG_COLUMNS = 960;

/** Every kind × emphasis, as the scene would draw them, each in its slot along a shelf. */
export const CATALOG_SAMPLES = BUILDING_KINDS.flatMap((kind) => EMPHASES.map((emphasis) => ({ kind, emphasis }))).map(
  (sample, i) => ({ ...sample, x: FIRST_SLOT + i * SLOT }),
);

/**
 * Every building family side by side: lit on the upper shelf, dark on the lower one. A review aid
 * and snapshot target for /engine-test/buildings, not part of the site.
 */
export function catalogScene({ artWidth, artHeight }: Pick<PixelLayout, "artWidth" | "artHeight">): DrawOp[] {
  const shelf = Math.floor(artHeight / 2);
  const shelves = [
    { horizon: shelf - 1, isLit: true },
    { horizon: artHeight - 1, isLit: false },
  ];
  return [
    rect(0, 0, artWidth, artHeight, "skyHigh"),
    ...shelves.flatMap(({ horizon, isLit }) => [
      rect(0, horizon, artWidth, 1, "ground"),
      ...CATALOG_SAMPLES.flatMap((sample) => drawStop(sample, { left: 0, horizon }, { isLit })),
    ]),
  ];
}
