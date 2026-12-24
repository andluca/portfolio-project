import type { PaletteColor, RectOp } from "../draw-op";
import { flatten } from "../flatten";
import type { Interior } from "../interior";
import { drawWith, type Pen } from "../places/kit";

/**
 * A stop's own building (issue 010, André 2026-12-23): every one works the same, so a stop is only
 * its design and its copy. The design is a facade, a door described in a few words, what stands in
 * front or lies below, and the room inside; this module draws the door on the stop, opens it for the transition
 * (spec §3.6) and works out how far clicks reach. Content gives the stop its card and its page.
 */

/** How the building looks right now: lit once reached, its door from closed (0) to open (1). */
export type OutsideState = { isLit: boolean; door: number };

/** Draws part of a building with its door on the stop's x, standing on the ground line (`base`). */
export type Part = (pen: Pen, x: number, base: number, isLit: boolean) => void;

/**
 * The door, always on the stop, its way in dark when open. Its opening is `width` × `height`
 * (width even), its sill `raise` rows above the ground line, a one-pixel `frame` around its top
 * and sides. It opens by sliding (two leaves part, meeting at `mullion`s, with a `shine` along
 * their top: glass) or by swinging (one leaf narrows, with a `window` that lights once reached
 * and a `knob`).
 */
export type Door = {
  width: number;
  height: number;
  raise?: number;
  frame: PaletteColor;
  opens: "slide" | "swing";
  leaf: PaletteColor;
  shine?: PaletteColor;
  mullion?: PaletteColor;
  window?: { dx: number; dy: number; width: number; height: number; lit: PaletteColor; dark: PaletteColor };
  knob?: { dy: number; color: PaletteColor };
};

export type BuildingDesign = {
  /** Everything around the door; the door is drawn over it. */
  facade: Part;
  /**
   * Its door; or, with none to open, the width of an open passage the facade draws, where he just
   * walks in, or a street the facade shows running away from us, where he walks up it. None for
   * a stop with nothing inside.
   */
  door?: Door | { passage: number } | "street";
  /** What stands in front of the door, drawn over it. */
  front?: Part;
  /** Whether there's a bench on the stop, its board 5 rows up: resting there, he takes a seat. */
  hasBench?: boolean;
  /** Its foundations: what's under it in the soil, from the ground line down: at most 31 rows, where the timeline dots start. */
  below?: Part;
  /** The room inside; the projects' neighborhood has a map instead (spec §3.8). */
  interior?: Interior;
};

/** How far a building reaches from its stop's x on each side: a click this close hits it. */
export type Reach = { left: number; right: number };

/** What the scene uses to draw a stop as its own building. */
export type StopArt = {
  reach: Reach;
  /** Half the width of its open passage, if it has one instead of a door. */
  passage?: number;
  /** Whether it's a street he walks up, away from us. */
  isStreet?: boolean;
  /** Whether he sits down on its bench once he rests at it. */
  hasBench?: boolean;
  draw: (pen: Pen, x: number, base: number, state: OutsideState) => void;
  /** The same drawing with the stop at x 0 and the ground line at y 0, as few rects as it takes: made once per state, for the frames. */
  ops: (state: OutsideState) => readonly RectOp[];
};

export type StopBuilding = { outside: StopArt; interior?: Interior };

export function defineBuilding({ facade, door, front, hasBench, below, interior }: BuildingDesign): StopBuilding {
  const draw = (pen: Pen, x: number, base: number, state: OutsideState) => {
    below?.(pen, x, base, state.isLit);
    facade(pen, x, base, state.isLit);
    if (door && door !== "street" && !("passage" in door)) drawDoor(pen, x, base, door, state);
    front?.(pen, x, base, state.isLit);
  };
  const drawn = new Map<string, readonly RectOp[]>();
  const ops = (state: OutsideState) => {
    const key = `${state.isLit} ${state.door}`;
    let made = drawn.get(key);
    if (!made) {
      const strokes = drawWith((pen) => draw(pen, 0, 0, state));
      const flat = flatten(strokes);
      drawn.set(key, (made = flat.length < strokes.length ? flat : strokes));
    }
    return made;
  };
  return { outside: { reach: reachOf(draw), draw, ops, hasBench, ...(door === "street" ? { isStreet: true } : door && "passage" in door && { passage: door.passage / 2 }) }, interior };
}

/** How far a building is drawn on each side of its stop, reached or not, in art pixels. */
function reachOf(draw: StopArt["draw"]): Reach {
  const ops = [false, true].flatMap((isLit) => drawWith((pen) => draw(pen, 0, 0, { isLit, door: 0 })));
  return { left: Math.max(...ops.map((op) => -op.x)), right: Math.max(...ops.map((op) => op.x + op.width - 1)) };
}

function drawDoor(pen: Pen, x: number, base: number, door: Door, { isLit, door: open }: OutsideState): void {
  const left = x - door.width / 2;
  const top = base - (door.raise ?? 0) - door.height;
  pen(left - 1, top - 1, door.width + 2, door.height + 1, door.frame);
  pen(left, top, door.width, door.height, "ink");
  if (open >= 1) return;

  if (door.opens === "slide") {
    const half = door.width / 2;
    const shift = Math.round(open * half);
    const leaf = half - shift;
    if (leaf <= 0) return;
    for (const leafLeft of [left, x + shift]) {
      pen(leafLeft, top, leaf, door.height, door.leaf);
      if (door.shine) pen(leafLeft, top, leaf, 1, door.shine);
    }
    if (door.mullion) {
      pen(x - shift - 1, top, 1, door.height, door.mullion);
      pen(x + shift, top, 1, door.height, door.mullion);
    }
    return;
  }

  const leaf = Math.max(1, Math.round(door.width * (1 - open)));
  pen(left, top, leaf, door.height, door.leaf);
  const window = door.window;
  if (!window || leaf < window.dx + window.width) return;
  pen(left + window.dx, top + window.dy, window.width, window.height, isLit ? window.lit : window.dark);
  if (door.knob) pen(left + leaf - 2, top + door.knob.dy, 1, 1, door.knob.color);
}
