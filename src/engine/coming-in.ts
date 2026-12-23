import { pixelLayout } from "@/domain/pixel-scale";
import { comingInAt } from "@/scene/going-in";
import { pixelBlocks } from "@/scene/pixel-blocks";
import { paint } from "./painter";

type ComingInWindow = Pick<Window, "innerWidth" | "innerHeight" | "devicePixelRatio" | "requestAnimationFrame" | "cancelAnimationFrame" | "performance">;

/**
 * Arriving from the walk (spec §3.6): paints the page all ink at once, then clears the pixel
 * blocks off it frame by frame, at the walk's art-pixel scale, and calls `onDone`. The grid
 * rounds up, so its blocks reach past the viewport's leftover edge. Returns a stop function.
 */
export function playComingIn({ canvas, win, onDone }: { canvas: HTMLCanvasElement; win: ComingInWindow; onDone: () => void }): () => void {
  const context = canvas.getContext("2d");
  if (!context) {
    onDone();
    return () => {};
  }
  const dpr = win.devicePixelRatio || 1;
  const { scale } = pixelLayout({ cssWidth: win.innerWidth, cssHeight: win.innerHeight, dpr });
  const grid = { scale, artWidth: Math.ceil((win.innerWidth * dpr) / scale), artHeight: Math.ceil((win.innerHeight * dpr) / scale) };
  canvas.width = grid.artWidth * scale;
  canvas.height = grid.artHeight * scale;
  canvas.style.width = `${canvas.width / dpr}px`;
  canvas.style.height = `${canvas.height / dpr}px`;
  context.imageSmoothingEnabled = false;

  const start = win.performance.now();
  let level = -1;
  let frame = 0;
  const draw = () => {
    const next = comingInAt(win.performance.now() - start);
    if (next !== level) {
      level = next;
      context.clearRect(0, 0, canvas.width, canvas.height);
      paint(context, pixelBlocks(grid, level), grid);
    }
    if (level > 0) frame = win.requestAnimationFrame(draw);
    else onDone();
  };
  draw();
  return () => win.cancelAnimationFrame(frame);
}
