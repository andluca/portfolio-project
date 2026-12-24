import type { Stop } from "@/content/schema";
import type { PlacedStop } from "@/domain/world";
import { rect, type DrawOp } from "./draw-op";
import type { Layer, LayerFrame } from "./layer";
import { drawWith } from "./places/kit";
import { STOP_ART } from "./stops";
import type { Reach } from "./stops/building";

type Emphasis = Stop["emphasis"];

/**
 * What the scene needs to draw a stop: which stop, where it stands, its kind and emphasis. Plain
 * data, so server components can hand it to the canvas without shipping the stop content to the browser.
 */
export type Building = { id: string; x: number; kind: Stop["kind"]; emphasis: Emphasis; place: Stop["place"] };

/** The buildings for placed stops. */
export function buildingsFrom(placed: readonly PlacedStop[]): Building[] {
  return placed.map(({ stop, x }) => ({ id: stop.id, x, kind: stop.kind, emphasis: stop.emphasis, place: stop.place }));
}
/** A building's footprint on screen: its full width, from its top row down to the ground line. */
type Box = { left: number; top: number; width: number; bottom: number; emphasis: Emphasis; isLit: boolean };

/** How far from its x a family building reaches on either side, flag included: a click this close hits it. */
export const BUILDING_REACH = 26;

/** How far a stop's building reaches: its own building's, or its family's. */
export function reachOf({ id }: { id: string }): Reach {
  return STOP_ART[id]?.reach ?? { left: BUILDING_REACH, right: BUILDING_REACH };
}

/** Emphasis decides weight (spec §3.3): landmarks tall, regular standard, minor small. */
const SIZES: Record<Emphasis, { width: number; height: number }> = {
  landmark: { width: 40, height: 120 },
  regular: { width: 44, height: 60 },
  minor: { width: 24, height: 24 },
};
/** Window size and spacing; landmarks get bigger, denser windows, so they glow stronger when lit. */
const WINDOWS: Record<Emphasis, { width: number; height: number; stepX: number; stepY: number }> = {
  landmark: { width: 3, height: 3, stepX: 5, stepY: 6 },
  regular: { width: 2, height: 3, stepX: 6, stepY: 7 },
  minor: { width: 2, height: 2, stepX: 6, stepY: 6 },
};
const WINDOW_INSET = { x: 3, y: 4 };

/** Door and counter height, in rows. */
const DOOR_ROWS = 6;
/** Awning height, in rows. */
const AWNING_ROWS = 4;

/** A wall's extent: where windows go. */
type Wall = { left: number; top: number; width: number; bottom: number };

/** Windows across a wall: amber once the stop is reached, dark glass before. */
function windows({ left, top, width, bottom }: Wall, { emphasis, isLit }: Box): DrawOp[] {
  const pattern = WINDOWS[emphasis];
  const ops: DrawOp[] = [];
  for (let y = top + WINDOW_INSET.y; y + pattern.height <= bottom - WINDOW_INSET.y; y += pattern.stepY) {
    for (let x = left + WINDOW_INSET.x; x + pattern.width <= left + width - WINDOW_INSET.x; x += pattern.stepX) {
      ops.push(rect(x, y, pattern.width, pattern.height, isLit ? "amber" : "skyHigh"));
    }
  }
  return ops;
}

/** A landmark's antenna, with a beacon that shines once the stop is reached. */
function beacon(box: Box): DrawOp[] {
  if (box.emphasis !== "landmark") return [];
  const center = box.left + Math.floor(box.width / 2);
  return [rect(center, box.top - 8, 1, 8, "ink"), rect(center - 1, box.top - 11, 3, 3, box.isLit ? "paper" : "muted")];
}

/** work: an office block. */
function office(box: Box): DrawOp[] {
  return [rect(box.left, box.top, box.width, box.bottom - box.top, "ink"), ...windows(box, box), ...beacon(box)];
}

/** education: a school with a stepped pitched roof, a door and a flag. */
function school(box: Box): DrawOp[] {
  const roofRows = Math.floor(box.width / 4);
  const center = box.left + Math.floor(box.width / 2);
  const roof = Array.from({ length: roofRows }, (_, row) => {
    const half = Math.round(((row + 1) * box.width) / 2 / roofRows);
    return rect(center - half, box.top + row, half * 2, 1, "ground");
  });
  const wallTop = box.top + roofRows;
  const right = box.left + box.width;
  return [
    ...roof,
    rect(box.left, wallTop, box.width, box.bottom - wallTop, "ink"),
    ...windows({ ...box, top: wallTop, bottom: box.bottom - DOOR_ROWS }, box),
    rect(center - 2, box.bottom - DOOR_ROWS, 4, DOOR_ROWS, "ground"),
    rect(right - 2, box.top - 8, 1, 8 + roofRows, "muted"),
    rect(right - 1, box.top - 8, 4, 3, box.isLit ? "amber" : "skyLow"),
    ...beacon(box),
  ];
}

/** research: an observatory with a stepped dome and its slit. */
function observatory(box: Box): DrawOp[] {
  const domeRows = Math.floor(box.width / 3);
  const center = box.left + Math.floor(box.width / 2);
  const dome = Array.from({ length: domeRows }, (_, row) => {
    const half = Math.round((box.width / 2) * Math.sqrt(1 - ((domeRows - row - 0.5) / domeRows) ** 2));
    return rect(center - half, box.top + row, half * 2, 1, "muted");
  });
  const wallTop = box.top + domeRows;
  return [
    ...dome,
    rect(center, box.top, 1, domeRows, "ink"),
    rect(box.left, wallTop, box.width, box.bottom - wallTop, "ink"),
    ...windows({ ...box, top: wallTop }, box),
    ...beacon(box),
  ];
}

/** project: a stall under an awning, with a back wall, a lantern and a counter. */
function stall(box: Box): DrawOp[] {
  const right = box.left + box.width;
  const center = box.left + Math.floor(box.width / 2);
  const underAwning = box.top + AWNING_ROWS;
  const postRows = box.bottom - underAwning;
  return [
    rect(box.left + 1, underAwning, box.width - 2, postRows, "ink"),
    rect(box.left, box.top, box.width, AWNING_ROWS, "muted"),
    rect(box.left + 1, underAwning, 1, postRows, "ink"),
    rect(right - 2, underAwning, 1, postRows, "ink"),
    rect(center - 1, underAwning + 1, 2, 2, box.isLit ? "amber" : "skyHigh"),
    ...windows({ left: box.left + 2, top: underAwning + AWNING_ROWS, width: box.width - 4, bottom: box.bottom - DOOR_ROWS }, box),
    rect(box.left + 2, box.bottom - DOOR_ROWS, box.width - 4, DOOR_ROWS, "ground"),
    ...beacon(box),
  ];
}

type BuildingKind = Exclude<Stop["kind"], "next">;

const FAMILIES: Record<BuildingKind, (box: Box) => DrawOp[]> = {
  education: school,
  work: office,
  research: observatory,
  project: stall,
};

/** Every kind that has a building: all but Next, whose horizon stays open. */
export const BUILDING_KINDS = Object.keys(FAMILIES) as BuildingKind[];

/**
 * One stop's building (spec §3.3): its own building if it has one (issue 010), otherwise its kind
 * picks the family and its emphasis the size. It's lit once the walker has reached it, and its door
 * opens while he goes in. The Next stop has no building: the line runs into the horizon.
 */
export function drawStop(
  { x, kind, emphasis, id }: Pick<Building, "x" | "kind" | "emphasis"> & { id?: string },
  { left, horizon }: Pick<LayerFrame, "left" | "horizon">,
  { isLit, door = 0 }: { isLit: boolean; door?: number },
): DrawOp[] {
  const own = id === undefined ? undefined : STOP_ART[id];
  if (own) return drawWith((pen) => own.draw(pen, x - left, horizon, { isLit, door }));
  if (kind === "next") return [];
  const { width, height } = SIZES[emphasis];
  const box = { left: x - left - Math.floor(width / 2), top: horizon - height, width, bottom: horizon, emphasis, isLit };
  return FAMILIES[kind](box);
}

/** The layer of every stop's building, lit behind the walker and dark ahead of it. */
export function buildingsLayer(buildings: readonly Building[]): Layer {
  return {
    name: "buildings",
    factor: 1,
    draw(frame) {
      return buildings.flatMap((building) => {
        const screenX = building.x - frame.left;
        // Off either edge, none of it shows: skipped.
        const { left, right } = reachOf(building);
        if (screenX + right < 0 || screenX - left >= frame.artWidth) return [];
        const door = frame.doorway?.x === building.x ? frame.doorway.frame.door : 0;
        return drawStop(building, frame, { isLit: frame.walker !== undefined && frame.walker.x >= building.x, door });
      });
    },
  };
}
