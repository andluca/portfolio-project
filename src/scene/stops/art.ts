import type { Pen } from "../places/kit";

/** How a stop's own building looks right now: lit once reached, its door from closed (0) to open (1). */
export type OutsideState = { isLit: boolean; door: number };

/**
 * A stop drawn as its own building instead of its kind's family (issue 010, per stop). It's drawn
 * with its door on the stop's x, standing on the ground line.
 */
export type StopArt = {
  /** How far from its x it reaches on either side: a click this close hits it. */
  reach: number;
  draw: (pen: Pen, x: number, base: number, state: OutsideState) => void;
};
