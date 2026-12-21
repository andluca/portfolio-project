import type { PixelLayout } from "@/domain/pixel-scale";
import { rect, type DrawOp } from "./draw-op";

/**
 * A scene that exists to check the engine, not to look good: flat sky and ground, a block standing
 * on the ground line, a board of single art pixels that any smoothing would turn grey, and a marker
 * on each edge column. Everything sits within the first 120 columns, the narrowest phone grid.
 */
const GROUND_ROWS = 20;
const HAZE_ROWS = 48;
const BOARD_SIZE = 8;
const EDGE_MARKER_ROWS = 16;

function checkerboard(left: number, top: number): DrawOp[] {
  return Array.from({ length: BOARD_SIZE * BOARD_SIZE }, (_, i) => {
    const row = Math.floor(i / BOARD_SIZE);
    const col = i % BOARD_SIZE;
    return rect(left + col, top + row, 1, 1, (row + col) % 2 === 0 ? "paper" : "ink");
  });
}

export function testScene({ artWidth, artHeight }: Pick<PixelLayout, "artWidth" | "artHeight">): DrawOp[] {
  const groundTop = artHeight - GROUND_ROWS;

  return [
    rect(0, 0, artWidth, artHeight, "skyHigh"),
    rect(0, groundTop - HAZE_ROWS, artWidth, HAZE_ROWS, "skyLow"),
    rect(0, groundTop, artWidth, GROUND_ROWS, "ground"),
    rect(12, groundTop - 40, 24, 40, "ink"),
    rect(16, groundTop - 34, 4, 4, "amber"),
    rect(28, groundTop - 34, 4, 4, "amber"),
    rect(22, groundTop - 12, 4, 12, "amber"),
    ...checkerboard(48, groundTop - BOARD_SIZE),
    rect(0, groundTop - EDGE_MARKER_ROWS, 1, EDGE_MARKER_ROWS, "amber"),
    rect(artWidth - 1, groundTop - EDGE_MARKER_ROWS, 1, EDGE_MARKER_ROWS, "amber"),
  ];
}
