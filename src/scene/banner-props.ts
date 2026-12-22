import { drawLaptop, drawSitting } from "./avatar";
import { rect, type DrawOp } from "./draw-op";
import { HILL_HALF_WIDTH, hillHeightAt, hillX } from "./hill";
import type { LayerFrame } from "./layer";
import { lifeStep } from "./places/kit";

/** The laptop sits this far in front of him on the hilltop. */
const LAPTOP_OFFSET = 6;

/**
 * The banner's grassy hill: André sitting on top behind his laptop, typing and now and then
 * looking up at the horizon (issue 010). Once the walk has a walker, he has stood up and the laptop
 * stays on the hill.
 */
export function drawBannerProps({ artWidth, horizon, left, walker, time }: LayerFrame): DrawOp[] {
  const center = hillX(artWidth);
  const hill: DrawOp[] = [];
  for (let dx = -HILL_HALF_WIDTH; dx < HILL_HALF_WIDTH; dx++) {
    const height = hillHeightAt(center + dx, artWidth);
    if (height > 0) hill.push(rect(center + dx - left, horizon - height, 1, height, "grass"), rect(center + dx - left, horizon - height, 1, 1, "grassLight"));
  }
  const groundAt = (x: number) => horizon - hillHeightAt(x, artWidth);
  const laptopX = center + LAPTOP_OFFSET;
  const laptop = drawLaptop(laptopX - left, groundAt(laptopX + 5) + 1);
  const sitter = walker ? [] : drawSitting(center - left, groundAt(center) + 1, lifeStep(time));
  return [...hill, ...sitter, ...laptop];
}
