import { describe, expect, it } from "vitest";
import { rect } from "@/scene/draw-op";
import { palette } from "@/styles/tokens";
import { paint, type PaintContext } from "./painter";

type Fill = { color: string; x: number; y: number; width: number; height: number };

/** A 2D context that records what was filled, in device pixels. */
function fakeContext(): PaintContext & { fills: Fill[] } {
  const fills: Fill[] = [];
  const context: PaintContext & { fills: Fill[] } = {
    fills,
    fillStyle: "",
    fillRect(x, y, width, height) {
      fills.push({ color: String(context.fillStyle), x, y, width, height });
    },
  };
  return context;
}

describe("paint", () => {
  it("fills each rect at art coordinates × scale, in its palette color", () => {
    const context = fakeContext();

    paint(context, [rect(2, 3, 4, 5, "amber")], { scale: 4 });

    expect(context.fills).toEqual([{ color: palette.amber, x: 8, y: 12, width: 16, height: 20 }]);
  });

  it("paints in order, so later ops cover earlier ones", () => {
    const context = fakeContext();

    paint(context, [rect(0, 0, 10, 10, "skyHigh"), rect(1, 1, 2, 2, "ink")], { scale: 1 });

    expect(context.fills.map((fill) => fill.color)).toEqual([palette.skyHigh, palette.ink]);
  });
});
