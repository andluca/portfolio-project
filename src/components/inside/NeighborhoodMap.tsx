"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import type { Locale } from "@/content/locales";
import { ui } from "@/content/ui";
import type { Facing } from "@/domain/avatar";
import { isWayOut, nearestLot, pathTo, stroll, STRIDE, type Lot, type Neighborhood, type Spot } from "@/domain/neighborhood";
import type { ProjectView } from "@/domain/projects";
import { strollStrips } from "@/scene/avatar";
import { COMING_IN_MS } from "@/scene/going-in";
import { BackToWalk } from "./BackToWalk";
import { crossedDoorway } from "./doorway-flag";
import { Paths } from "./Paths";
import { ProjectDetails } from "./ProjectDetails";
import { useWayBack } from "./WayBack";

/** One step of his walk; the walk cycle's frame changes every FRAME_STEPS of them. */
export const STROLL_MS = 33;
const FRAME_STEPS = 4;
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
/** How far behind the entrance he appears, coming in through the gateway. */
const GATEWAY_X = 8;

const STRIPS = strollStrips();
type Way = keyof typeof STRIPS;
/** Standing: the side cycle's last frame, and the others' second. */
const STANDING: Record<Way, number> = { side: 3, down: 1, up: 1 };

type Direction = { dx: -1 | 0 | 1; dy: -1 | 0 | 1 };
const KEYS: Record<string, Direction> = Object.fromEntries(
  ([[["ArrowLeft", "a", "A"], -1, 0], [["ArrowRight", "d", "D"], 1, 0], [["ArrowUp", "w", "W"], 0, -1], [["ArrowDown", "s", "S"], 0, 1]] as const).flatMap(([keys, dx, dy]) => keys.map((key) => [key, { dx, dy }])),
);
const isTyping = (target: EventTarget | null) => target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
const isControl = (target: EventTarget | null) => target instanceof HTMLElement && /^(A|BUTTON)$/.test(target.tagName);

type Pose = { way: Way; facing: Facing; frame: number };
type Props = {
  map: Neighborhood;
  /** In the lots' order. */
  projects: readonly ProjectView[];
  locale: Locale;
  name: string;
  role: string;
  /** Back to the walk, at this stop. */
  back: string;
  /** The ground and its buildings, drawn on the server. */
  children: ReactNode;
};

/**
 * The projects' neighborhood, played (spec §3.8, André 2026-12-24). The arrows (and WASD) walk him
 * in every direction while held; a click walks him there, and one on a building, to its door. The
 * project he's at shows its card beside the map, with its links; Enter or E follows the first.
 * Out the end of the street he came in by, he's back on the walk (WayBack). The camera follows him
 * in CSS (.neighborhood-ground in globals.css), from the two custom properties a step sets.
 */
export function NeighborhoodMap({ map, projects, locale, name, role, back, children }: Props) {
  const t = ui[locale].projects;
  const leave = useWayBack();
  const viewRef = useRef<HTMLDivElement>(null);
  const groundRef = useRef<HTMLDivElement>(null);
  const spotRef = useRef<Spot>(map.entrance);
  const pathRef = useRef<Spot[]>([]);
  const walkRef = useRef<() => void>(undefined);
  const [pose, setPose] = useState<Pose>({ way: "side", facing: "right", frame: STANDING.side });
  const [here, setHere] = useState<string>();

  useLayoutEffect(() => {
    const held: Direction[] = [];
    let steps = 0;
    let isOut = false;
    let ticker: number | undefined;
    const moveTo = (spot: Spot) => {
      spotRef.current = spot;
      groundRef.current?.style.setProperty("--x", String(spot.x));
      groundRef.current?.style.setProperty("--y", String(spot.y));
      setHere(nearestLot(spot, map)?.id);
    };

    /** Where the keys take him next, or the walk he was sent on; undefined when there's nowhere to go. */
    function next(at: Spot): Spot | undefined {
      if (held.length > 0) {
        const dx = held.findLast((direction) => direction.dx !== 0)?.dx ?? 0;
        const dy = held.findLast((direction) => direction.dy !== 0)?.dy ?? 0;
        return stroll(at, { dx, dy }, map);
      }
      const path = pathRef.current;
      while (path[0] && path[0].x === at.x && path[0].y === at.y) path.shift();
      if (!path[0]) return undefined;
      const [across, down] = [path[0].x - at.x, path[0].y - at.y];
      const along = stroll(at, { dx: Math.sign(across), dy: 0 }, map, Math.min(STRIDE, Math.abs(across)));
      const spot = stroll(along, { dx: 0, dy: Math.sign(down) }, map, Math.min(STRIDE, Math.abs(down)));
      if (spot.x === at.x && spot.y === at.y) path.length = 0;
      return spot;
    }

    function tick() {
      const at = spotRef.current;
      const to = next(at);
      if (!to) {
        window.clearInterval(ticker);
        ticker = undefined;
        steps = 0;
        setPose((last) => ({ ...last, frame: STANDING[last.way] }));
        return;
      }
      const isGoingLeft = to.x < at.x || held.some(({ dx }) => dx < 0);
      if (isGoingLeft && !isOut && isWayOut(to, map)) {
        isOut = true;
        leave();
      }
      const [dx, dy] = [to.x - at.x, to.y - at.y];
      if (steps % FRAME_STEPS === 0) {
        const frame = steps / FRAME_STEPS;
        setPose((last) => ({
          way: dx !== 0 ? "side" : dy > 0 ? "down" : dy < 0 ? "up" : last.way,
          facing: dx < 0 ? "left" : dx > 0 ? "right" : last.facing,
          frame,
        }));
      }
      steps++;
      moveTo(to);
    }
    const walk = () => {
      ticker ??= window.setInterval(tick, STROLL_MS);
    };
    walkRef.current = walk;

    // Through the gateway, he waits at it while the blocks clear, then walks in. Shown any other
    // way, also by the router a second time, he's where he comes in.
    pathRef.current = [];
    const isArriving = crossedDoorway("in") && !window.matchMedia(REDUCED_MOTION).matches;
    moveTo(isArriving ? { x: GATEWAY_X, y: map.entrance.y } : map.entrance);
    const arrival = isArriving
      ? window.setTimeout(() => {
          pathRef.current = [map.entrance];
          walk();
        }, COMING_IN_MS)
      : undefined;

    const isCovered = () => window.scrollY > (viewRef.current?.offsetHeight ?? 0) / 2;
    function onKeyDown(event: KeyboardEvent) {
      const direction = KEYS[event.key];
      if (!direction || event.altKey || event.ctrlKey || event.metaKey || isTyping(event.target) || isCovered()) return;
      event.preventDefault();
      if (!held.includes(direction)) held.push(direction);
      pathRef.current = [];
      walk();
    }
    function onKeyUp(event: KeyboardEvent) {
      const i = held.indexOf(KEYS[event.key]);
      if (i >= 0) held.splice(i, 1);
    }
    const letGo = () => void (held.length = 0);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", letGo);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", letGo);
      window.clearInterval(ticker);
      window.clearTimeout(arrival);
    };
  }, [map, leave]);

  const linkRef = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (!/^(Enter|e|E)$/.test(event.key) || event.altKey || event.ctrlKey || event.metaKey || isTyping(event.target) || isControl(event.target)) return;
      if (window.scrollY <= (viewRef.current?.offsetHeight ?? 0) / 2) linkRef.current?.click();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function sendTo(spot: Spot) {
    pathRef.current = pathTo(spotRef.current, spot, map);
    walkRef.current?.();
  }
  function onGroundClick(event: MouseEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const px = box.width / map.width;
    if (!px) return;
    const spot = { x: Math.round((event.clientX - box.left) / px), y: Math.round((event.clientY - box.top) / px) };
    sendTo(map.lots.find(({ building }) => isIn(spot, building))?.door ?? spot);
  }

  const project = projects.find(({ id }) => id === here);
  const strip = STRIPS[pose.way];
  return (
    <section aria-label={t.map} className="neighborhood">
      <div ref={viewRef} className="neighborhood-view">
        {/* A pointer's shortcut: the names on the map are buttons, and the arrows walk. */}
        <div ref={groundRef} data-testid="ground" onClick={onGroundClick} className="neighborhood-ground" style={{ "--cols": map.width, "--rows": map.height, "--x": map.entrance.x, "--y": map.entrance.y } as CSSProperties}>
          {children}
          {map.lots.map((lot, i) => (
            <Plate key={lot.id} lot={lot} name={projects[i].name} isHere={lot.id === here} onGo={() => sendTo(lot.door)} />
          ))}
          <BackToWalk href={back} label={ui[locale].inside.back} className="neighborhood-plate bg-red-orange px-2 py-1 font-pixel text-[10px] leading-none text-ink" style={{ "--at-x": 13, "--at-y": map.streets[0].y - 9 } as CSSProperties}>
            <span aria-hidden="true">◀</span>
          </BackToWalk>
          <svg aria-hidden="true" className="neighborhood-andre" viewBox={`${(pose.frame % strip.frames) * strip.frameWidth} 0 ${strip.frameWidth} ${strip.height}`} shapeRendering="crispEdges" data-way={pose.way} style={pose.way === "side" && pose.facing === "left" ? { scale: "-1 1" } : undefined}>
            <Paths ops={strip.ops} />
          </svg>
        </div>
      </div>
      <div role="status" className="flex flex-col gap-4 overflow-y-auto bg-ink p-5 text-sm text-paper lg:px-8 lg:pb-8 lg:pt-28">
        {project ? (
          <ProjectDetails project={project} heading="p" stackLabel={t.stack} linkRef={linkRef} hint={t.enter} />
        ) : (
          <>
            <p className="font-pixel text-2xl text-amber">{name}</p>
            <p className="text-amber">{role}</p>
            <p className="hint-keys text-muted">{t.hint}</p>
            <p className="hint-touch text-muted">{t.touchHint}</p>
          </>
        )}
      </div>
    </section>
  );
}

const isIn = ({ x, y }: Spot, area: Lot["building"]) => x >= area.x && x < area.x + area.width && y >= area.y && y < area.y + area.height;

/** A project's name over its building: pressed, he walks to its door. */
function Plate({ lot, name, isHere, onGo }: { lot: Lot; name: string; isHere: boolean; onGo: () => void }) {
  const at = { "--at-x": lot.building.x + lot.building.width / 2, "--at-y": lot.building.y - 3 } as CSSProperties;
  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        onGo();
      }}
      className={`neighborhood-plate px-2 py-1 font-pixel text-[10px] leading-none ${isHere ? "bg-red-orange text-ink" : "bg-ink/90 text-lime"}`}
      style={at}
    >
      {name}
    </button>
  );
}
