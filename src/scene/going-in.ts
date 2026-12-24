import type { Facing } from "@/domain/avatar";
import { BLOCK_LEVELS } from "./pixel-blocks";

/**
 * Getting in (spec §3.6), as André picked it (issue 010): at the door, it slides open, he steps
 * into the dark and is gone, it closes, and the screen goes to ink in pixel blocks. Inside, the
 * blocks clear off the room and he walks in. Stepped, one frame every GOING_IN_FRAME_MS.
 */

/** 20% faster than the preview's 100 ms, as André asked. */
export const GOING_IN_FRAME_MS = 80;

/** One frame at the doorway, going in or coming out. */
export type DoorwayFrame = {
  /** The frame's number, from 0: the scene repaints when it changes. */
  step: number;
  /** The entered building's door, from closed (0) to open (1). */
  door: number;
  walker: "shown" | "shadow" | "gone";
  /** How many frames into the building he is, for one with no door to open (an open passage): he just walks in. */
  into: number;
  facing: Facing;
  /** How many levels of pixel blocks cover the screen (pixelBlocks). */
  blocks: number;
};

type AtTheDoor = Pick<DoorwayFrame, "door" | "walker">;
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
/** He's all the way in by the last of them. */
const ALL_IN = AT_THE_DOOR.length - 1;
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
export function goingInAt(elapsed: number): DoorwayFrame {
  const step = frameAt(elapsed, GOING_IN_FRAMES);
  if (step < AT_THE_DOOR.length) return { step, ...AT_THE_DOOR[step], into: step, facing: "right", blocks: 0 };
  return { step, door: 0, walker: "gone", into: ALL_IN, facing: "right", blocks: Math.min(BLOCK_LEVELS, (step - AT_THE_DOOR.length + 1) * BLOCK_STEP) };
}

/**
 * Coming back (André, 2026-12-23): the same transition the other way. The page inside fills with
 * blocks; on the walk they clear off the building, its door opens, he steps out of the dark and
 * it closes behind him, at the stop he went in.
 */
export const LEAVING_MS = BLOCK_FRAMES * GOING_IN_FRAME_MS;
const COMING_OUT_FRAMES = BLOCK_FRAMES + AT_THE_DOOR.length;
export const COMING_OUT_MS = COMING_OUT_FRAMES * GOING_IN_FRAME_MS;
const OUT_OF_THE_DOOR = [...AT_THE_DOOR].reverse();

/** The block levels over the page inside `elapsed` ms after "back to the horizon". */
export function leavingAt(elapsed: number): number {
  return Math.min(BLOCK_LEVELS, (frameAt(elapsed, BLOCK_FRAMES) + 1) * BLOCK_STEP);
}

/** The walk's frame `elapsed` ms after it opens, coming back from a building. */
export function comingOutAt(elapsed: number): DoorwayFrame {
  const step = frameAt(elapsed, COMING_OUT_FRAMES);
  if (step < BLOCK_FRAMES) return { step, door: 0, walker: "gone", into: ALL_IN, facing: "left", blocks: BLOCK_LEVELS - step * BLOCK_STEP };
  const out = Math.min(step - BLOCK_FRAMES, ALL_IN);
  return { step, ...OUT_OF_THE_DOOR[out], into: ALL_IN - out, facing: "left", blocks: 0 };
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
