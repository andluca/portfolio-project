import { BLOCK_LEVELS } from "./pixel-blocks";

/**
 * Getting in (spec §3.6), as André picked it (issue 010): at the door, it slides open, he steps
 * into the dark and is gone, it closes, and the screen goes to ink in pixel blocks. Inside, the
 * blocks clear off the room and he walks in. Stepped, one frame every GOING_IN_FRAME_MS.
 */

/** 20% faster than the preview's 100 ms, as André asked. */
export const GOING_IN_FRAME_MS = 80;

export type GoingInFrame = {
  /** The frame's number, from 0: the scene repaints when it changes. */
  step: number;
  /** The entered building's door, from closed (0) to open (1). */
  door: number;
  walker: "shown" | "shadow" | "gone";
  /** How many levels of pixel blocks cover the screen (pixelBlocks). */
  blocks: number;
};

type AtTheDoor = Pick<GoingInFrame, "door" | "walker">;
const AT_THE_DOOR: readonly AtTheDoor[] = [
  { door: 0, walker: "shown" },
  { door: 0.5, walker: "shown" },
  { door: 1, walker: "shown" },
  { door: 1, walker: "shown" },
  { door: 1, walker: "shadow" },
  { door: 1, walker: "shadow" },
  { door: 1, walker: "gone" },
  { door: 0.5, walker: "gone" },
  { door: 0, walker: "gone" },
];
/** Block levels added (or, coming in, cleared) per frame. */
const BLOCK_STEP = 2;
const BLOCK_FRAMES = BLOCK_LEVELS / BLOCK_STEP;
const GOING_IN_FRAMES = AT_THE_DOOR.length + BLOCK_FRAMES;

/** From the click to a screen all ink: then the page inside loads. */
export const GOING_IN_MS = GOING_IN_FRAMES * GOING_IN_FRAME_MS;
/** From the page inside appearing all ink to the room clear. */
export const COMING_IN_MS = BLOCK_FRAMES * GOING_IN_FRAME_MS;

const frameAt = (elapsed: number, frames: number) => Math.max(0, Math.min(frames, Math.floor(elapsed / GOING_IN_FRAME_MS)));

/** The walk's frame `elapsed` ms after "go inside". */
export function goingInAt(elapsed: number): GoingInFrame {
  const step = frameAt(elapsed, GOING_IN_FRAMES);
  if (step < AT_THE_DOOR.length) return { step, ...AT_THE_DOOR[step], blocks: 0 };
  return { step, door: 0, walker: "gone", blocks: Math.min(BLOCK_LEVELS, (step - AT_THE_DOOR.length + 1) * BLOCK_STEP) };
}

/** The block levels still over the room `elapsed` ms after the page inside appears. */
export function comingInAt(elapsed: number): number {
  return Math.max(0, BLOCK_LEVELS - frameAt(elapsed, BLOCK_FRAMES) * BLOCK_STEP);
}

/** Art pixels he covers per frame walking into the room: the walk's pace on the horizon. */
const WALK_IN_STEP = 3;
/** He appears at least this far from the room's left edge, so he's whole from the first frame. */
const WALK_IN_EDGE = 4;

/** Walking into the room after the blocks clear: where he starts and how many steps to his place at `to`. */
export function walkIn(to: number): { from: number; steps: number } {
  const steps = Math.max(0, Math.floor((to - WALK_IN_EDGE) / WALK_IN_STEP));
  return { from: to - steps * WALK_IN_STEP, steps };
}
