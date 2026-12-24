import type { Place } from "@/content/schema";
import { placeSpans, type PlaceSpan } from "@/domain/world";
import { rect, type DrawOp, type RectOp } from "./draw-op";
import type { Layer, LayerFrame } from "./layer";
import { campinasLife, drawCampinas, drawPlane } from "./places/campinas";
import { drawHometown, HOMETOWN_SPAN, hometownLife } from "./places/hometown";
import { along, jitter, LIFE_LOOP_STEPS, lifeStep } from "./places/kit";
import { drawFarSaoPaulo, drawHighway, highwayLife, SAO_PAULO_VALLEY } from "./places/road";
import { drawRioPreto, RIO_PRETO_REACH, rioPretoLife } from "./places/rio-preto";
import { scaleOps } from "./places/scale";

/**
 * The horizon behind the walk follows André's career (issue 010): the hometown on the banner, São
 * José do Rio Preto, then Campinas across every experience, then fields and a highway with São
 * Paulo far away. Two layers: far hills with São Paulo, and the backdrop with the cities, hills,
 * orange groves and fields. Cities are placed from the stops' places, so they stand behind them.
 */

export const FAR_HILLS_FACTOR = 0.3;
export const BACKDROP_FACTOR = 0.6;

/** Rows the cities stand above the ground line: the fields in between. */
const CITY_LIFT = 16;
/** Campinas sits further back than Rio Preto, so it's drawn at 70%. */
const CAMPINAS_SCALE = 0.7;
const CAMPINAS_MARGIN = { before: 60, after: 70 };
/** The highway runs this far past Next. */
const HIGHWAY_RUN = 400;
/** Where São Paulo shows, as a share of the screen, when the walker stands at Next; and its base above the horizon. */
const SAO_PAULO_AT = 0.62;
const SAO_PAULO_LIFT = 40;
/** The plane over Campinas: how high, and how far it flies across the city in a minute. */
const PLANE = { lift: 128, flight: 700 };
/** Columns drawn past either screen edge, so pieces that straddle it are kept. */
const CULL_MARGIN = 80;

type Point = { place: Place; x: number };

/** Where a world x lands on a layer: at `share` of the screen when the walker stands on it. */
export function onLayer(x: number, artWidth: number, factor: number, share = 0.5): number {
  return Math.round((x - Math.floor(artWidth / 3)) * factor) + Math.floor(artWidth * share);
}

/** Merges columns of equal height into one rect each, from `top(height)` down to the bottom. */
function columns(frame: LayerFrame, heightAt: (worldX: number) => number, color: DrawOp["color"]): DrawOp[] {
  const { artWidth, artHeight, horizon, left } = frame;
  const ops: DrawOp[] = [];
  let start = 0;
  while (start < artWidth) {
    const height = heightAt(start + left);
    let end = start + 1;
    while (end < artWidth && heightAt(end + left) === height) end++;
    ops.push(rect(start, horizon - height, end - start, artHeight - horizon + height, color));
    start = end;
  }
  return ops;
}

/** The ops near the screen, moved onto it; the rest of a long city is left out. */
function onScreen(ops: readonly RectOp[], { left, artWidth }: LayerFrame): RectOp[] {
  const shown: RectOp[] = [];
  for (const op of ops) if (op.x + op.width > left - CULL_MARGIN && op.x < left + artWidth + CULL_MARGIN) shown.push({ ...op, x: op.x - left });
  return shown;
}
const isInView = (from: number, to: number, { left, artWidth }: LayerFrame) =>
  to >= left - CULL_MARGIN && from <= left + artWidth + CULL_MARGIN;

// ---- far hills, with São Paulo in a dip between them ----

function farHillHeight(x: number): number {
  return 58 + Math.round(14 * Math.sin(x / 47) + 7 * Math.sin(x / 19 + 1.3));
}

function saoPauloX(spans: readonly PlaceSpan[], artWidth: number): number | undefined {
  const road = spans.find((span) => span.place === "road");
  return road && onLayer(road.from, artWidth, FAR_HILLS_FACTOR, SAO_PAULO_AT);
}

export function farHillsLayer(points: readonly Point[]): Layer {
  const spans = placeSpans(points);
  return {
    name: "far hills",
    factor: FAR_HILLS_FACTOR,
    draw(frame) {
      const city = saoPauloX(spans, frame.artWidth);
      const valley = (x: number) => {
        const distance = city === undefined ? Infinity : Math.abs(x - city);
        return distance < SAO_PAULO_VALLEY.reach ? Math.round(SAO_PAULO_VALLEY.depth * Math.cos((distance / SAO_PAULO_VALLEY.reach) * (Math.PI / 2))) : 0;
      };
      const saoPaulo = city !== undefined && isInView(city - 70, city + 70, frame) ? onScreen(drawFarSaoPaulo(city, frame.horizon - SAO_PAULO_LIFT), frame) : [];
      return [...saoPaulo, ...columns(frame, (x) => farHillHeight(x) + 10 - valley(x), "hillFar")];
    },
  };
}

// ---- the backdrop: green hills with orange groves, the cities, fields ----

function midHillHeight(x: number): number {
  return 34 + Math.round(12 * Math.sin(x / 33 + 2) + 5 * Math.sin(x / 11));
}

/** Rows of orange trees on the green hills, between `from` and `to` on the layer. */
function groves(frame: LayerFrame, from: number, to: number, base: number): DrawOp[] {
  const { left, artWidth, horizon } = frame;
  const ops: DrawOp[] = [];
  for (let row = 0; row < 4; row++) {
    // Trees sit on a world grid (every 6 columns, odd rows offset by 3), so they never shift as the camera moves.
    const start = Math.max(from, left - 8);
    const phase = (row % 2) * 3;
    for (let x = start + ((((phase - start) % 6) + 6) % 6); x < Math.min(to, left + artWidth + 8); x += 6) {
      const y = horizon - midHillHeight(x) + 3 + row * 5;
      if (y > base - 2) continue;
      const sx = x - left;
      ops.push(rect(sx, y, 4, 3, "grove"), rect(sx + 1, y - 1, 2, 1, "grove"));
      if (jitter(x * 7 + row) < 0.55) ops.push(rect(sx + 1 + (row % 2), y + 1, 1, 1, "orange"));
    }
  }
  return ops;
}

/** Plantation rows in the fields between the cities and the walk, anchored to the layer. */
function fields(frame: LayerFrame, base: number): DrawOp[] {
  const { left, artWidth, artHeight, horizon } = frame;
  const ops: DrawOp[] = [rect(0, base, artWidth, artHeight - base, "hillMid")];
  for (let y = base + 2, row = 0; y < horizon - 1; y += 3, row++) {
    const phase = (row % 2) * 4;
    // Start one dash early, so a dash straddling the left edge still shows its visible part.
    const first = left + ((((phase - left) % 8) + 8) % 8) - 8;
    for (let x = first; x < left + artWidth; x += 8) ops.push(rect(x - left, y, 5, 1, "hillMidDark"));
  }
  return ops;
}

/** A city on the layer: where it starts and ends, its still art, and its life at a given step. */
type City = { from: number; to: number; draw: () => RectOp[]; life: (step: number) => RectOp[] };

/** The cities for this screen width, on the layer: where each starts and ends, and how to draw it. */
function cities(spans: readonly PlaceSpan[], artWidth: number, base: number, horizon: number): City[] {
  const at = (x: number) => onLayer(x, artWidth, BACKDROP_FACTOR);
  const home = Math.floor(artWidth / 2);
  const list: City[] = [
    { from: home + HOMETOWN_SPAN.from, to: home + HOMETOWN_SPAN.to, draw: () => drawHometown(home, base), life: (step) => hometownLife(home, base, step) },
  ];
  for (const span of spans) {
    if (span.place === "rio-preto") {
      const center = at((span.from + span.to) / 2);
      list.push({
        from: center - RIO_PRETO_REACH,
        to: center + RIO_PRETO_REACH,
        draw: () => drawRioPreto(center, base),
        life: (step) => rioPretoLife(center, base, step),
      });
    } else if (span.place === "campinas") {
      const from = at(span.from) - CAMPINAS_MARGIN.before;
      const to = at(span.to) + CAMPINAS_MARGIN.after;
      const middle = Math.round((from + to) / 2);
      const wide = (x: number) => middle + (x - middle) / CAMPINAS_SCALE;
      const scaling = { scale: CAMPINAS_SCALE, anchorX: middle, base };
      list.push({
        from,
        to,
        draw: () => scaleOps(drawCampinas(wide(from), wide(to), base), scaling),
        life: (step) => [
          ...scaleOps(campinasLife(wide(from), wide(to), base, step), scaling),
          ...drawPlane(from + along(step, LIFE_LOOP_STEPS, PLANE.flight), horizon - PLANE.lift),
        ],
      });
    } else {
      const from = (list.at(-1)?.to ?? at(span.from) - 150) + 6;
      const to = at(span.to) + HIGHWAY_RUN;
      list.push({ from, to, draw: () => drawHighway(from, to, base), life: (step) => highwayLife(from, to, base, step) });
    }
  }
  return list;
}

/** Where the groves go: everywhere on the hills except right behind a city's center. */
function groveStretches(list: readonly City[]): [number, number][] {
  const [home, ...rest] = list;
  const homeCenter = home.from - HOMETOWN_SPAN.from;
  const stretches: [number, number][] = [[-Infinity, homeCenter - 100]];
  let start = homeCenter + 110;
  for (const city of rest) {
    stretches.push([start, city.from - 6]);
    start = city.to + 10;
  }
  stretches.push([start, Infinity]);
  return stretches;
}

export function backdropLayer(points: readonly Point[]): Layer {
  const spans = placeSpans(points);
  // The cities and their still art depend only on the screen width and the ground line, so they're
  // built once per pair and reused frame after frame; only their life is drawn anew.
  let built: { artWidth: number; horizon: number; list: City[]; still: Map<City, RectOp[]> } | undefined;
  return {
    name: "backdrop",
    factor: BACKDROP_FACTOR,
    draw(frame) {
      const base = frame.horizon - CITY_LIFT;
      if (built?.artWidth !== frame.artWidth || built.horizon !== frame.horizon) {
        built = { artWidth: frame.artWidth, horizon: frame.horizon, list: cities(spans, frame.artWidth, base, frame.horizon), still: new Map() };
      }
      const { list, still } = built;
      const stillArt = (city: City) => still.get(city) ?? still.set(city, city.draw()).get(city)!;
      return [
        ...columns(frame, midHillHeight, "hillMid"),
        ...hillTexture(frame),
        ...groveStretches(list).flatMap(([from, to]) => groves(frame, from, to, base)),
        ...fields(frame, base),
        ...list
          .filter((city) => isInView(city.from, city.to, frame))
          .flatMap((city) => [...onScreen(stillArt(city), frame), ...onScreen(city.life(lifeStep(frame.time)), frame)]),
      ];
    },
  };
}

/** Darker dots along the hilltops, every other column of the layer. */
function hillTexture(frame: LayerFrame): DrawOp[] {
  const { left, artWidth, horizon } = frame;
  const ops: DrawOp[] = [];
  for (let x = left + (left & 1); x < left + artWidth; x += 2) ops.push(rect(x - left, horizon - midHillHeight(x) + 1, 1, 1, "hillMidDark"));
  return ops;
}
