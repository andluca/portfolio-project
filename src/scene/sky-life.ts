import { rect, type DrawOp, type PaletteColor } from "./draw-op";
import type { Layer, LayerFrame } from "./layer";
import { jitter, lifeStep, pingpong } from "./places/kit";
import { spriteOps, type SpriteGrid } from "./sprite";

/**
 * Life in the sky (issue 010), pre-scripted like the cities': flocks of small birds in loose Vs,
 * green maritacas dashing in pairs, urubus circling high, and jets crossing with a contrail behind
 * them. Each kind flies in a lane: a pattern on its layer that drifts at the kind's speed, so it
 * never jumps back to a start, and everything moves in whole-pixel steps.
 */

/** Sky life flies between these many rows above the horizon. */
export const SKY_LIFE_BAND = { low: 64, high: 236 };

/** Wings: gliding, up, gliding, down, a frame every two steps. */
const WINGS: readonly SpriteGrid[] = [["oo.oo", "..o.."], ["o...o", ".ooo."], ["oo.oo", "..o.."], ["..o..", "oo.oo"]];
const FLAP_STEPS = 2;
/** An urubu soaring: long broad wings held in a shallow V, bigger than the small birds. */
const URUBU: SpriteGrid = ["o.....o", ".oo.oo.", "...o..."];
/** A jet, flying right: the tail fin, the fuselage, the wing below. */
const JET: SpriteGrid = ["o..........", "ooooooooooo", "...ggg....."];
/** The contrail behind a jet: solid, then breaking up. */
const CONTRAIL = { solid: 24, broken: 14 };

/** A group in a lane: drawn from its anchor (the lead's left edge, its altitude's row) at a step. */
type Lane = {
  /** One chance of a group per this many columns of the layer. */
  cell: number;
  chance: number;
  /** Columns per life step; negative flies left. */
  speed: number;
  /** The rows above the horizon a group's anchor sits between. */
  altitude: readonly [number, number];
  /** How far a group reaches from its anchor, either way, for culling. */
  reach: number;
  draw: (x: number, y: number, step: number, seed: number) => DrawOp[];
};

function bird(x: number, y: number, step: number, phase: number, color: PaletteColor): DrawOp[] {
  return spriteOps(WINGS[Math.floor((step + phase) / FLAP_STEPS) % WINGS.length], { o: color }, x, y);
}

/** A loose V of small dark birds flying left, the lead in front and the rest trailing behind. */
const FLOCK: readonly (readonly [number, number])[] = [[0, 0], [6, -2], [6, 2], [12, -4], [12, 4]];
function flock(x: number, y: number, step: number, seed: number): DrawOp[] {
  const size = 3 + Math.floor(jitter(seed + 1) * 3);
  return FLOCK.slice(0, size).flatMap(([dx, dy], i) => bird(x + dx, y + dy, step, i * 3, "bird"));
}

/** Maritacas in a pair or three, flying right fast and bobbing, as they do. */
const MARITACAS: readonly (readonly [number, number])[] = [[0, 0], [-6, 1], [-11, -1]];
function maritacas(x: number, y: number, step: number, seed: number): DrawOp[] {
  const size = 2 + Math.floor(jitter(seed + 2) * 2);
  return MARITACAS.slice(0, size).flatMap(([dx, dy], i) => bird(x + dx, y + dy + pingpong(step + i * 2, 2) - 1, step, i * 2 + 1, "maritaca"));
}

/** Urubus circling on a thermal, slowly, each a little further round. */
const CIRCLE_STEPS = 160;
function urubus(x: number, y: number, step: number, seed: number): DrawOp[] {
  const count = 2 + Math.floor(jitter(seed + 3) * 2);
  const radius = 12 + Math.floor(jitter(seed + 4) * 6);
  return Array.from({ length: count }, (_, i) => {
    const angle = ((step / CIRCLE_STEPS + i / count) % 1) * 2 * Math.PI;
    return spriteOps(URUBU, { o: "urubu" }, x + Math.round(radius * Math.cos(angle)), y + Math.round((radius / 3) * Math.sin(angle)));
  }).flat();
}

/** A jet crossing high, flying right, its contrail behind it. */
function jet(x: number, y: number): DrawOp[] {
  const trail: DrawOp[] = [rect(x - CONTRAIL.solid, y + 1, CONTRAIL.solid, 1, "cloud")];
  for (let k = CONTRAIL.solid + 1; k < CONTRAIL.solid + CONTRAIL.broken; k += 2) trail.push(rect(x - k, y + 1, 1, 1, "cloud"));
  return [...trail, ...spriteOps(JET, { o: "offWhite", g: "lightGray" }, x, y)];
}

const LANES: readonly Lane[] = [
  { cell: 240, chance: 0.55, speed: -1, altitude: [84, 150], reach: 20, draw: flock },
  { cell: 330, chance: 0.5, speed: 1.5, altitude: [72, 110], reach: 20, draw: maritacas },
  { cell: 380, chance: 0.45, speed: 0, altitude: [150, 190], reach: 30, draw: (x, y, step, seed) => urubus(x, y, step, seed) },
  { cell: 640, chance: 0.6, speed: 0.5, altitude: [196, 230], reach: CONTRAIL.solid + CONTRAIL.broken + 12, draw: (x, y) => jet(x, y) },
];

function drawLane(lane: Lane, index: number, { left, artWidth, horizon, time }: LayerFrame): DrawOp[] {
  const step = lifeStep(time);
  const drift = Math.floor(step * lane.speed);
  const ops: DrawOp[] = [];
  // The whole lane drifts together: a group's place on the layer is its cell's, plus the drift.
  const first = Math.floor((left - drift - lane.reach) / lane.cell) - 1;
  for (let cell = first; cell * lane.cell + drift - lane.reach < left + artWidth; cell++) {
    const seed = cell * 13 + index * 1000;
    if (jitter(seed) > lane.chance) continue;
    const x = cell * lane.cell + Math.floor(jitter(seed + 5) * (lane.cell / 2)) + drift - left;
    const [low, high] = lane.altitude;
    const y = horizon - low - Math.floor(jitter(seed + 6) * (high - low));
    ops.push(...lane.draw(x, y, step, seed));
  }
  return ops;
}

/** Birds and planes, a little nearer than the clouds. */
export const skyLifeLayer: Layer = {
  name: "sky life",
  factor: 0.25,
  draw: (frame) => LANES.flatMap((lane, index) => drawLane(lane, index, frame)),
};
