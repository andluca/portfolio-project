import { describe, expect, it } from "vitest";
import type { RectOp } from "../draw-op";
import { campinasLife } from "./campinas";
import { hometownLife, HOMETOWN_FIELD } from "./hometown";
import { LIFE_LOOP_STEPS, lifeStep, LIFE_STEP_MS, pingpong } from "./kit";
import { highwayLife } from "./road";
import { rioPretoLife } from "./rio-preto";

// Issue 010: the cities are alive with pre-scripted loops, like a GIF: kids on the hometown pitch,
// people on the Represa's track and its fountain, the Maria Fumaça and the caravel in Campinas, cars on
// the highway. Each moves in steps, stays in its own stretch, and the whole city repeats every minute.

const BASE = 200;
const places: { name: string; life: (step: number) => RectOp[]; stretch: [number, number] }[] = [
  { name: "the hometown's kids and ball", life: (step) => hometownLife(500, BASE, step), stretch: [500 + HOMETOWN_FIELD.from, 500 + HOMETOWN_FIELD.to] },
  { name: "Rio Preto's walkers, fountain, capybaras and cars", life: (step) => rioPretoLife(800, BASE, step), stretch: [800 - 170, 800 + 170] },
  { name: "Campinas' train, smoke and caravel", life: (step) => campinasLife(0, 2000, BASE, step), stretch: [0, 2000] },
  { name: "the highway's cars", life: (step) => highwayLife(100, 900, BASE, step), stretch: [100, 900] },
];

describe("each city's life", () => {
  it("moves as time passes", () => {
    for (const { name, life } of places) expect(life(5), name).not.toEqual(life(0));
  });

  it("stays in its own stretch, above the ground line, in whole non-empty rects", () => {
    for (const { name, life, stretch: [from, to] } of places) {
      for (let step = 0; step < LIFE_LOOP_STEPS; step += 7) {
        for (const op of life(step)) {
          expect([op.x, op.y, op.width, op.height].every(Number.isInteger), name).toBe(true);
          expect(op.width, name).toBeGreaterThan(0);
          expect(op.height, name).toBeGreaterThan(0);
          expect(op.x, name).toBeGreaterThanOrEqual(from);
          expect(op.x + op.width, name).toBeLessThanOrEqual(to);
          expect(op.y + op.height, name).toBeLessThanOrEqual(BASE);
        }
      }
    }
  });

  it("loops like a GIF: a minute later it looks the same", () => {
    for (const { name, life } of places) for (const step of [0, 37, 211]) expect(life(step + LIFE_LOOP_STEPS), name).toEqual(life(step));
  });
});

describe("lifeStep", () => {
  it("moves the life on once per step, so the art moves in visible steps", () => {
    expect(lifeStep(0)).toBe(0);
    expect(lifeStep(LIFE_STEP_MS - 1)).toBe(0);
    expect(lifeStep(LIFE_STEP_MS)).toBe(1);
  });
});

describe("pingpong", () => {
  it("goes up to the span and back", () => {
    expect([0, 1, 2, 3, 4, 5, 6].map((step) => pingpong(step, 3))).toEqual([0, 1, 2, 3, 2, 1, 0]);
  });
});
