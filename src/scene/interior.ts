import type { PaletteColor, RectOp } from "./draw-op";
import { drawWith, type Pen } from "./places/kit";

/**
 * The inside of a building (spec §3.6, issue 010): every one shares the room, the furniture comes
 * with the room type, and each building dresses it with its own things. Drawn in art pixels,
 * facing the back wall.
 */

/** The room's shell: its size and the colors of its two-tone wall and its floor. */
export type Room = { width: number; height: number; wall: PaletteColor; dado: PaletteColor; floor: PaletteColor; floorSpeck: PaletteColor };

/** What a room type furnishes it with. */
export type RoomKind = "lab" | "classroom" | "auditorium" | "workshop" | "office";

/** Where things go in a room: people and furniture stand on `stand`, the wall meets the floor at `wallBottom`. */
export type RoomFrame = { width: number; height: number; stand: number; wallBottom: number };

export type Interior = {
  room: Room;
  kind: RoomKind;
  /** The left x of each piece of the room type's furniture. */
  furniture: readonly number[];
  /** André's left x once he has walked in. */
  andreAt: number;
  /** The building's own things, over the room and its furniture. */
  dress: (pen: Pen, frame: RoomFrame) => void;
};

/** Rows of floor in front of where people stand, and between them and the wall. */
const FLOOR_FRONT = 10;
const FLOOR_BACK = 10;
const CEILING_ROWS = 4;
/** The lower, painted part of the wall, as a share of its height (Brazilian schools and offices). */
const DADO_SHARE = 0.38;
const LIGHT = { width: 14, spacing: 56, first: 20 };
const SPECK_STEP = { x: 9, y: 3 };

export function roomFrame({ width, height }: Room): RoomFrame {
  const stand = height - FLOOR_FRONT;
  return { width, height, stand, wallBottom: stand - FLOOR_BACK };
}

/** The room, its furniture, then the building's own things. */
export function drawInterior(interior: Interior): RectOp[] {
  const frame = roomFrame(interior.room);
  return drawWith((pen) => {
    shell(pen, interior.room, frame);
    for (const x of interior.furniture) FURNITURE[interior.kind](pen, x, frame.stand);
    interior.dress(pen, frame);
  });
}

/** Ceiling and its tube lights, the two-tone wall, the baseboard, a speckled floor. */
function shell(pen: Pen, room: Room, { width, height, wallBottom }: RoomFrame): void {
  pen(0, 0, width, CEILING_ROWS, "concrete");
  pen(0, CEILING_ROWS, width, 1, "concreteShade");
  for (let x = LIGHT.first; x + LIGHT.width < width; x += LIGHT.spacing) {
    pen(x, CEILING_ROWS, LIGHT.width, 1, "lightGray");
    pen(x + 1, CEILING_ROWS + 1, LIGHT.width - 2, 1, "white");
  }
  const wallTop = CEILING_ROWS + 1;
  pen(0, wallTop, width, wallBottom - wallTop, room.wall);
  const dadoTop = Math.round(wallBottom - (wallBottom - wallTop) * DADO_SHARE);
  pen(0, dadoTop, width, wallBottom - dadoTop, room.dado);
  pen(0, dadoTop, width, 1, "concreteShade");
  pen(0, wallBottom, width, 1, "concreteShade");
  pen(0, wallBottom + 1, width, height - wallBottom - 1, room.floor);
  for (let y = wallBottom + 3; y < height; y += SPECK_STEP.y) {
    for (let x = (y * 7) % SPECK_STEP.x; x < width; x += SPECK_STEP.x) pen(x, y, 1, 1, room.floorSpeck);
  }
}

/** A lab desk with its computer, the screen on, and the chair in front of it. 18 columns. */
function labDesk(pen: Pen, x: number, stand: number): void {
  pen(x, stand - 10, 18, 2, "woodLight");
  pen(x, stand - 8, 18, 1, "wood");
  pen(x + 1, stand - 7, 1, 7, "wood");
  pen(x + 16, stand - 7, 1, 7, "wood");
  pen(x + 4, stand - 18, 10, 7, "ink");
  pen(x + 5, stand - 17, 8, 5, "screenGlow");
  pen(x + 6, stand - 15, 4, 1, "towerWindow");
  pen(x + 6, stand - 13, 5, 1, "towerWindow");
  pen(x + 8, stand - 11, 2, 1, "ink");
  pen(x + 5, stand - 11, 8, 1, "lightGray");
  pen(x + 6, stand - 5, 7, 1, "roadDark");
  pen(x + 12, stand - 11, 1, 6, "roadDark");
  pen(x + 9, stand - 4, 1, 4, "roadDark");
}

/** A school desk-chair facing right, toward the front of the room: its back, the seat, its writing arm. 10 columns. */
function schoolChair(pen: Pen, x: number, stand: number): void {
  pen(x + 1, stand - 6, 7, 1, "wood");
  pen(x + 1, stand - 13, 1, 7, "roadDark");
  pen(x, stand - 13, 3, 1, "roadDark");
  pen(x + 5, stand - 9, 5, 1, "woodLight");
  pen(x + 7, stand - 8, 1, 2, "roadDark");
  pen(x + 1, stand - 5, 1, 5, "roadDark");
  pen(x + 6, stand - 5, 1, 5, "roadDark");
}

const TIERS = { count: 5, width: 12, rise: 5 };

/**
 * A lecture hall's bank of seats, seen from the side, facing right: tiers rising to the left, each
 * with its crimson seat, its dark back and the white writing board folded on it. 61 columns.
 */
function seatBank(pen: Pen, x: number, stand: number): void {
  const floor = stand - 5;
  for (let tier = 0; tier < TIERS.count; tier++) {
    const left = x + (TIERS.count - 1 - tier) * TIERS.width;
    const top = floor - tier * TIERS.rise;
    // the step, its edge lit
    pen(left, top, TIERS.width, floor - top + 1, "concreteShade");
    pen(left, top, TIERS.width, 1, "concrete");
    // the seat: leg, cushion, back, the writing board on the back of the row ahead
    pen(left + 4, top - 3, 1, 3, "ink");
    pen(left + 2, top - 4, 6, 2, "locomotiveRed");
    pen(left + 1, top - 10, 2, 7, "locomotiveRed");
    pen(left, top - 10, 1, 10, "ink");
    pen(left - 1, top - 11, 3, 1, "white");
    pen(left + 10, top - 8, 1, 8, "ink");
    pen(left + 7, top - 8, 4, 1, "white");
  }
}

/** A stretch of a workshop's conveyor belt, to line up into a longer one: its belt, its rollers, a leg. 26 columns. */
function conveyor(pen: Pen, x: number, stand: number): void {
  pen(x, stand - 9, 26, 3, "roadDark");
  pen(x, stand - 9, 26, 1, "road");
  for (let k = 2; k < 26; k += 6) pen(x + k, stand - 8, 2, 2, "lightGray");
  pen(x + 11, stand - 6, 3, 6, "roadDark");
}

/** An office desk seen from the side of the room: a white top on trestles, a wide screen with code, a mesh chair. 24 columns. */
function officeDesk(pen: Pen, x: number, stand: number): void {
  pen(x, stand - 10, 24, 2, "offWhite");
  pen(x, stand - 8, 24, 1, "lightGray");
  for (const leg of [2, 20]) pen(x + leg, stand - 7, 1, 7, "roadDark");
  pen(x + 4, stand - 19, 15, 8, "ink");
  pen(x + 5, stand - 18, 13, 6, "window");
  for (const [dx, dy, width, color] of [[1, 1, 5, "glassGreen"], [3, 2, 7, "lakeLight"], [3, 3, 4, "orange"], [1, 4, 6, "glassGreen"]] as const) pen(x + 5 + dx, stand - 18 + dy, width, 1, color);
  pen(x + 11, stand - 11, 1, 1, "ink");
  pen(x + 8, stand - 6, 8, 1, "ink");
  pen(x + 15, stand - 13, 1, 7, "ink");
  pen(x + 11, stand - 5, 1, 4, "roadDark");
  pen(x + 8, stand - 1, 7, 1, "roadDark");
}

const FURNITURE: Record<RoomKind, (pen: Pen, x: number, stand: number) => void> = { lab: labDesk, classroom: schoolChair, auditorium: seatBank, workshop: conveyor, office: officeDesk };

/** Art pixels he covers per frame walking in a room: the walk's pace on the horizon. */
export const ROOM_STEP = 3;

/**
 * One frame of André walking in a room (André, 2026-12-23): a step either way, stopping at the far
 * wall. Walking back past `exitAt`, where he came in, he's on his way out of the building.
 */
export function roomWalk(x: number, direction: -1 | 1, { roomWidth, spriteWidth, exitAt }: { roomWidth: number; spriteWidth: number; exitAt: number }): { x: number; isOut: boolean } {
  const next = x + direction * ROOM_STEP;
  if (direction < 0 && next < exitAt) return { x: next, isOut: true };
  return { x: Math.min(roomWidth - spriteWidth, Math.max(exitAt, next)), isOut: false };
}
