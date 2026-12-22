import type { PixelLayout } from "@/domain/pixel-scale";
import type { palette } from "@/styles/tokens";

/** A palette token name. Scene code names colors; only the painter turns them into hex. */
export type PaletteColor = keyof typeof palette;

/** A filled rectangle, in whole art pixels. */
export type RectOp = {
  kind: "rect";
  x: number;
  y: number;
  width: number;
  height: number;
  color: PaletteColor;
};

/** One drawing instruction for the painter. Sprites are drawn as rect runs (`spriteOps`). */
export type DrawOp = RectOp;

export function rect(x: number, y: number, width: number, height: number, color: PaletteColor): RectOp {
  return { kind: "rect", x, y, width, height, color };
}

/** Turns the current layout and frame time into what to draw. */
export type Scene = (layout: PixelLayout, time: number) => readonly DrawOp[];
