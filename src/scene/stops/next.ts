import type { Pen } from "../places/kit";
import { defineBuilding } from "./building";

/**
 * The last stop, a bus stop by the road (André, 2026-12-24: the path goes on, "mas podemos
 * compartilhar uma parada"): a shelter with a bench for two. He sits down on it with his coffee
 * (scene/avatar), and the other one waits on the empty seat beside him. Past it, the line runs on
 * to the horizon.
 */
const LEFT = -15;
const WIDTH = 50;
const HEIGHT = 30;
/** The bench, from his side of it to the other seat's; its board is where a bench's is (`hasBench`). */
const BENCH = { from: -8, to: 21, board: 5 };
const HIS_CUP = 5;
const YOUR_CUP = 13;

function cup(pen: Pen, x: number, floor: number, isSteaming: boolean): void {
  pen(x, floor - 3, 3, 3, "white");
  pen(x + 3, floor - 2, 1, 1, "white");
  pen(x, floor - 3, 3, 1, "wood");
  if (!isSteaming) return;
  pen(x, floor - 6, 1, 2, "white");
  pen(x + 2, floor - 7, 1, 2, "white");
}

function facade(pen: Pen, cx: number, base: number, isLit: boolean): void {
  const x = cx + LEFT;
  const top = base - HEIGHT;
  // the pavement it stands on
  pen(x - 6, base - 1, WIDTH + 34, 1, "concrete");
  // the glass at the back, its frame, the light caught on it
  pen(x + 3, top + 4, WIDTH - 6, HEIGHT - 8, "skyLow");
  for (let k = 0; k < 14; k++) pen(x + 21 + k, top + 17 - k, 3, 1, "cloud");
  for (const dx of [3, 20, 35, WIDTH - 4]) pen(x + dx, top + 4, 1, HEIGHT - 4, "slabBand");
  // the map of the line on its panel, the next stop still to be filled
  pen(x + WIDTH - 13, top + 7, 8, 14, "ink");
  pen(x + WIDTH - 12, top + 8, 6, 12, isLit ? "white" : "lightGray");
  pen(x + WIDTH - 10, top + 9, 1, 10, "lime");
  for (const dy of [9, 12, 15]) pen(x + WIDTH - 11, top + dy, 3, 1, "ink");
  pen(x + WIDTH - 11, top + 17, 3, 2, isLit ? "redOrange" : "slabBand");
  // the roof, thick, its edge in the banner's red-orange, the light under it
  pen(x - 2, top, WIDTH + 4, 3, "redOrange");
  pen(x - 2, top + 3, WIDTH + 4, 1, "redOrangeDeep");
  pen(x - 1, top - 1, WIDTH + 2, 1, "orange");
  if (isLit) {
    pen(x + 6, top + 4, 28, 1, "glassYellow");
    pen(x + 8, top + 5, 24, 1, "ipeYellowLight");
  }
  // the bench for two: its back, its board, its legs
  const [from, width] = [cx + BENCH.from, BENCH.to - BENCH.from];
  const board = base - BENCH.board;
  pen(from, board - 5, width, 2, "woodLight");
  pen(from, board - 3, width, 1, "wood");
  for (const dx of [2, width - 3]) {
    pen(from + dx, board - 3, 1, 3, "roadDark");
    pen(from + dx, board + 2, 1, 3, "roadDark");
  }
  pen(from, board, width, 1, "woodLight");
  pen(from, board + 1, width, 1, "wood");
  // the coffees: his is in his hand once he's here
  if (!isLit) cup(pen, cx + HIS_CUP, board, false);
  cup(pen, cx + YOUR_CUP, board, isLit);
  // the sign on its post: a bus
  const post = x + WIDTH + 7;
  pen(post, base - 38, 1, 38, "slabBand");
  pen(post - 5, base - 46, 11, 11, "white");
  pen(post - 4, base - 45, 9, 9, "lake");
  pen(post - 3, base - 44, 7, 6, "white");
  pen(post - 2, base - 43, 5, 2, "lake");
  pen(post - 3, base - 38, 2, 1, "ink");
  pen(post + 2, base - 38, 2, 1, "ink");
}

function front(pen: Pen, cx: number, base: number): void {
  const x = cx + LEFT + WIDTH + 12;
  pen(x, base - 4, 14, 4, "tree");
  pen(x + 1, base - 5, 11, 1, "treeLight");
  for (const dx of [2, 7, 11]) pen(x + dx, base - 4, 1, 1, "ipePink");
}

export const next = defineBuilding({ facade, front, hasBench: true });
