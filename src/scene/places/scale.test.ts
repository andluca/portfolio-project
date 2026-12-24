import { describe, expect, it } from "vitest";
import { rect } from "../draw-op";
import { scaleOps } from "./scale";

// Issue 010: Campinas sits further away than Rio Preto, so it's drawn smaller, standing on the same
// ground line. Scaling happens around an anchor that moves with the layer, so the city never
// slides against its neighbors (the bug André saw in the sketch).

describe("scaleOps", () => {
  const around = { anchorX: 100, base: 100 };

  it("leaves ops alone at full size", () => {
    const ops = [rect(90, 80, 10, 20, "stone"), rect(130, 95, 3, 5, "brick")];
    expect(scaleOps(ops, { ...around, scale: 1 })).toEqual(ops);
  });

  it("shrinks a rect toward the anchor, still standing on the ground line", () => {
    expect(scaleOps([rect(110, 80, 10, 20, "stone")], { ...around, scale: 0.5 })).toEqual([rect(105, 90, 5, 10, "stone")]);
    expect(scaleOps([rect(80, 90, 10, 10, "stone")], { ...around, scale: 0.5 })).toEqual([rect(90, 95, 5, 5, "stone")]);
  });

  it("keeps every rect at least one art pixel", () => {
    const [op] = scaleOps([rect(100, 98, 1, 1, "ink")], { ...around, scale: 0.5 });
    expect(op.width).toBe(1);
    expect(op.height).toBe(1);
  });

  it("moves with its anchor: shifting both shifts the result by the same whole pixels", () => {
    const ops = [rect(110, 80, 10, 20, "stone"), rect(141, 70, 7, 30, "slab")];
    const shifted = ops.map((op) => ({ ...op, x: op.x + 37 }));
    const still = scaleOps(ops, { ...around, scale: 0.7 });
    const moved = scaleOps(shifted, { anchorX: 137, base: 100, scale: 0.7 });
    expect(moved).toEqual(still.map((op) => ({ ...op, x: op.x + 37 })));
  });
});
