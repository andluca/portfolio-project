import { drawLaptop, drawSitting, LAPTOP_ON_LAP, LAPTOP_WIDTH } from "./avatar";
import { rect, type DrawOp } from "./draw-op";
import { HILL_HALF_WIDTH, hillHeightAt, hillX } from "./hill";
import type { LayerFrame } from "./layer";
import { lifeStep } from "./places/kit";

/**
 * The banner's grassy hill: André sitting on top with his laptop on his lap, tapping the keys while
 * its screen glows (issue 010). Once the walk has a walker, he has stood up and left the laptop on
 * the grass, still glowing.
 */
export function drawBannerProps({ artWidth, horizon, left, walker, time }: LayerFrame): DrawOp[] {
  const center = hillX(artWidth);
  // Once the walk has moved on, the hill (and the laptop left on it) is off screen: nothing to draw.
  if (center + HILL_HALF_WIDTH < left || center - HILL_HALF_WIDTH > left + artWidth) return [];
  const hill: DrawOp[] = [];
  for (let dx = -HILL_HALF_WIDTH; dx < HILL_HALF_WIDTH; dx++) {
    const height = hillHeightAt(center + dx, artWidth);
    if (height > 0) hill.push(rect(center + dx - left, horizon - height, 1, height, "grass"), rect(center + dx - left, horizon - height, 1, 1, "grassLight"));
  }
  const step = lifeStep(time);
  const laptopX = center + LAPTOP_ON_LAP.dx;
  // Put down, the laptop rests on the grass under its middle.
  if (walker) return [...hill, ...drawLaptop(laptopX - left, horizon - hillHeightAt(laptopX + Math.floor(LAPTOP_WIDTH / 2), artWidth), step)];

  // He sits a row into the grass; the laptop rests on his thighs, drawn first so his hand taps its deck.
  const seat = horizon - hillHeightAt(center, artWidth) + 1;
  return [...hill, ...drawLaptop(laptopX - left, seat - LAPTOP_ON_LAP.rise, step), ...drawSitting(center - left, seat, step)];
}
