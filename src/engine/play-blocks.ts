import { pixelLayout } from "@/domain/pixel-scale";
import { pixelBlocks } from "@/scene/pixel-blocks";
import { paint } from "./painter";

type BlocksWindow = Pick<Window, "innerWidth" | "innerHeight" | "devicePixelRatio" | "requestAnimationFrame" | "cancelAnimationFrame" | "performance">;

type Play = {
  canvas: HTMLCanvasElement;
  win: BlocksWindow;
  /** The block levels to show `elapsed` ms in (comingInAt, leavingAt). */
  levelAt: (elapsed: number) => number;
  duration: number;
  onDone: () => void;
};

/**
 * The pixel blocks over a page (spec §3.6): arriving from the walk they clear off it, leaving for
 * the walk they cover it. Paints the first frame at once, before the browser paints, then one per
 * level change at the walk's art-pixel scale, and calls `onDone` after `duration`. The grid rounds
 * up, so its blocks reach past the viewport's leftover edge. Returns a stop function.
 */
export function playBlocks({ canvas, win, levelAt, duration, onDone }: Play): () => void {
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
    const elapsed = win.performance.now() - start;
    const next = levelAt(elapsed);
    if (next !== level) {
      level = next;
      context.clearRect(0, 0, canvas.width, canvas.height);
      paint(context, pixelBlocks(grid, level), grid);
    }
    if (elapsed < duration) frame = win.requestAnimationFrame(draw);
    else onDone();
  };
  draw();
  return () => win.cancelAnimationFrame(frame);
}
