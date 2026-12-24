import type { RectOp } from "../draw-op";

export type Scaling = {
  /** 1 is full size; 0.7 draws the art at 70%. */
  scale: number;
  /** The column the art shrinks toward. It moves with the layer, so the art never slides. */
  anchorX: number;
  /** The ground line the art stands on; it stays put. */
  base: number;
};

/** Shrinks finished art toward its anchor and ground line, in whole art pixels, never below one. */
export function scaleOps(ops: readonly RectOp[], { scale, anchorX, base }: Scaling): RectOp[] {
  if (scale === 1) return [...ops];
  const toX = (x: number) => anchorX + Math.round((x - anchorX) * scale);
  const toY = (y: number) => base - Math.round((base - y) * scale);
  return ops.map((op) => {
    const x = toX(op.x);
    const y = toY(op.y);
    return { ...op, x, y, width: Math.max(1, toX(op.x + op.width) - x), height: Math.max(1, toY(op.y + op.height) - y) };
  });
}
