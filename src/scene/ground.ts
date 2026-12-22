import { rect, type DrawOp } from "./draw-op";
import type { LayerFrame } from "./layer";
import { drawBannerProps } from "./banner-props";

/** The nearest layer: the earth below the ground line and everything standing on it. */
export function drawGround(frame: LayerFrame): DrawOp[] {
  const { artWidth, artHeight, horizon } = frame;
  return [rect(0, horizon, artWidth, artHeight - horizon, "ground"), ...drawBannerProps(frame)];
}
