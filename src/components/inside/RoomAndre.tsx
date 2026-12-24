"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { Facing } from "@/domain/avatar";
import { standingOps, walkStrip } from "@/scene/avatar";
import { COMING_IN_MS, GOING_IN_FRAME_MS, walkIn } from "@/scene/going-in";
import { ROOM_STEP, roomWalk } from "@/scene/interior";
import { crossedDoorway } from "./doorway-flag";
import { Paths } from "../Paths";
import { useWayBack } from "./WayBack";

const STRIP = walkStrip();
const { frameWidth: WIDTH, height: HEIGHT } = STRIP;
const STANDING = standingOps(0, HEIGHT);
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const KEYS: Record<string, -1 | 1> = { ArrowLeft: -1, a: -1, A: -1, ArrowRight: 1, d: 1, D: 1 };
const isTyping = (target: EventTarget | null) => target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

/** Where he is and what he's doing: `frame` -1 is standing, otherwise the walk cycle's frame. */
type Pose = { x: number; facing: Facing; frame: number };

/**
 * André in a building's room (André, 2026-12-23). Arriving through the door he walks in from it
 * once the blocks clear; then ←/→ (and A/D) walk him around while held, and walking back out the
 * side he came in leaves the building (WayBack). One frame every GOING_IN_FRAME_MS, the walk's
 * pace. Without JS he stands at his place.
 */
export function RoomAndre({ andreAt, stand, roomWidth }: { andreAt: number; stand: number; roomWidth: number }) {
  const leave = useWayBack();
  const [pose, setPose] = useState<Pose>({ x: andreAt, facing: "right", frame: -1 });
  const poseRef = useRef(pose);
  const exitAt = walkIn(andreAt).from;

  useLayoutEffect(() => {
    const bounds = { roomWidth, spriteWidth: WIDTH, exitAt };
    let held: -1 | 0 | 1 = 0;
    let isWalkingIn = false;
    let isOut = false;
    let ticker: number | undefined;
    const show = (next: Pose) => {
      poseRef.current = next;
      setPose(next);
    };

    function tick() {
      const { x, facing, frame } = poseRef.current;
      const step = frame + 1;
      if (isOut) return show({ x: x - ROOM_STEP, facing: "left", frame: step });
      if (isWalkingIn) {
        if (x < andreAt) return show({ x: Math.min(andreAt, x + ROOM_STEP), facing: "right", frame: step });
        isWalkingIn = false;
      }
      if (held !== 0) {
        const next = roomWalk(x, held, bounds);
        if (next.isOut) {
          isOut = true;
          leave();
        }
        return show({ x: next.x, facing: held < 0 ? "left" : "right", frame: step });
      }
      window.clearInterval(ticker);
      ticker = undefined;
      show({ x, facing, frame: -1 });
    }
    const walk = () => {
      if (ticker === undefined) ticker = window.setInterval(tick, GOING_IN_FRAME_MS);
    };

    // Through the door: he waits at it while the blocks clear, then walks in. Otherwise he stands
    // at his place, also when the router shows the page again after he walked out of it.
    let arrival: number | undefined;
    const isArriving = crossedDoorway("in") && !window.matchMedia(REDUCED_MOTION).matches;
    show({ x: isArriving ? exitAt : andreAt, facing: "right", frame: -1 });
    if (isArriving) {
      arrival = window.setTimeout(() => {
        isWalkingIn = true;
        walk();
      }, COMING_IN_MS);
    }

    function onKeyDown(event: KeyboardEvent) {
      const direction = KEYS[event.key];
      if (!direction || event.altKey || event.ctrlKey || event.metaKey || isTyping(event.target)) return;
      event.preventDefault();
      held = direction;
      walk();
    }
    function onKeyUp(event: KeyboardEvent) {
      if (KEYS[event.key] === held) held = 0;
    }
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.clearInterval(ticker);
      window.clearTimeout(arrival);
    };
  }, [andreAt, exitAt, roomWidth, leave]);

  const top = stand - HEIGHT;
  // Facing left mirrors him around his own middle.
  const place = pose.facing === "left" ? `translate(${pose.x + WIDTH} ${top}) scale(-1 1)` : `translate(${pose.x} ${top})`;
  return (
    <g transform={place} data-andre={pose.frame < 0 ? "standing" : "walking"} data-x={pose.x} data-facing={pose.facing}>
      {pose.frame < 0 ? (
        <Paths ops={STANDING} />
      ) : (
        <svg width={WIDTH} height={HEIGHT} viewBox={`${(pose.frame % STRIP.frames) * WIDTH} 0 ${WIDTH} ${HEIGHT}`}>
          <Paths ops={STRIP.ops} />
        </svg>
      )}
    </g>
  );
}
