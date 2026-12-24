import type { Place } from "@/content/schema";
import type { DrawOp } from "./draw-op";
import { GROUND_DEPTH, type Layer } from "./layer";
import { spriteOps, type SpriteColors, type SpriteGrid } from "./sprite";

/**
 * Fossils in the soil under the walk (issue 010), after the rocks the route really crosses. The
 * northwest of São Paulo state, the hometown and Rio Preto, sits on the Late Cretaceous Bauru Group:
 * big theropods, titanosaurs, land crocodyliforms like Baurusuchus, eggs. Around Campinas lies
 * the Paleozoic of the Paraná Basin: Mesosaurus, Glossopteris leaves, fish, trilobites, giant
 * griffinflies (and, André's pick, a sauropod at the city's end). Toward São Paulo is the newest
 * layer: petrified tech. Few of them, mostly giants and mediums; two giants raise their heads and
 * necks from below the screen, their bodies out of sight, one under Rio Preto and one under Campinas.
 */

export type FossilKind =
  | "tyrannosaur"
  | "sauropod"
  | "titanosaur"
  | "crocSkull"
  | "eggs"
  | "bone"
  | "trilobite"
  | "griffinfly"
  | "mesosaurus"
  | "leaf"
  | "fish"
  | "floppy"
  | "crt"
  | "mouse";

/** A fossil: its kind, its left edge's world x, and how many rows below the ground line its top lies. */
export type Fossil = { kind: FossilKind; x: number; depth: number };

const COLORS: SpriteColors = { o: "bone", O: "boneShade", x: "groundDark" };

const SPRITES: Record<FossilKind, SpriteGrid> = {
  // A tyrannosaur's gigantic head, jaws gaping, on the top of its neck: the rest lies below the screen.
  tyrannosaur: [
    ".................oooooo...............................",
    "............oooooooooooooooo..........................",
    ".........ooooooooooooooooooooooo......................",
    "......oooooooooOOOOOOOOoooooooooooo...................",
    "....oooooooooooooOxOoooooooooooooooooo................",
    "...oooooOOooooooOxxxOoooooooooooooooooooo.............",
    "..oooooOxxOoooooxxxxxoooooooooooooooooooooo...........",
    "..oooooxxxxoooooxxxxxooooooooooooooooooooooooo........",
    ".ooooooxxxxoooooxxxxxooooooOOOOOOooooooooooooooo......",
    ".ooooooxxxxoooooxxxxxooooOOxxxxxxOOoooooooooooooo.....",
    ".ooooooxxxxooooooxxxooooOxxxxxxxxxxOoooooooooooooo....",
    ".ooooooxxxxoooooooxoooooxxxxxxxxxxxxooooooooooooOOO...",
    ".ooooooxxxxoooooooooooooxxxxxxxxxxxxooooooooooooxxxo..",
    ".Ooooooxxxxooooooooooooooxxxxxxxxxxoooooooooooooxxxoo.",
    "..ooooooxxoooooooooooooooooxxxxxxoooooooooooooooxxxoo.",
    "..ooooooooooooooooooooooooooooooooooooooooooooooooooo.",
    "..ooooooooooooooooooooooooooooooooooooooooooooooooooO.",
    "..oooooooooooooooooooooooooooooooooooooooooooooooooO..",
    "..OoooOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO...",
    "...OooooooooOOOooOoo..................................",
    "....OoooOOOO...oo.oo.oo.oo.oo.oo.oo.oo.oo.oo.oo.oo.oo.",
    ".....OOO.......oO.oO.oO.oo.oo.oo.oo.oo.oo.oO.oO.oO.oO.",
    "...............O..O..O..oO.oO.oO.oO.oO.oO.O..O..O..O..",
    "........................O..O..O..O..O..O..............",
    ".....ooo..............................................",
    ".....oooooooo......o..o..o..o.........................",
    "....Ooooooooooooooooo.oo.oo.oo.o..o...................",
    ".....Ooooooooooooooooooo.oo.oO.oo.oo.o..o.............",
    "......ooooooOOOOooooooooooooo..oo.oO.oo.oo............",
    "......oooooOxxxxOoooooooooooooooooo..oo.oo.o..o.......",
    "...o..Oooooxxxxxxooooooooooooooooooooooooo.oo.oo......",
    "..ooo..oooooxxxxooooooooooooooooooooooooooooooooooo...",
    ".Oooo..ooooooooooooooooooooooooooooooooooooooooooooO..",
    "..OoooOOooooooOooooooooooooooooooooooooooooooooooOO...",
    "...ooooooooooo.OOOOOoooooooooooooooooooooooooooOO.....",
    "...ooooooooooo......OOOOOOOOoooooooooooOOOOOOOO.......",
    "o..Oooooooooooo.............OOOOOOOOOOO...............",
    "oo..oooooOOOOOO.......................................",
    "oo..ooooo.............................................",
    "oooOOooooooOOOOO......................................",
    "ooooooooooo...........................................",
    "ooooooooooo...........................................",
    "Oooooooooooo..........................................",
    ".oooooOOOOOO..........................................",
    ".ooooo................................................",
    "OOooooooOOOOO.........................................",
    "OOOOOOOO..............................................",
  ],
  // A sauropod's small head on its long neck, curving down out of sight.
  sauropod: [
    "..........................ooooo.........",
    "........................ooOOOOOoo.......",
    ".......................ooOxxOOOOoooo....",
    ".......................oOOxxOOOOOoxooo..",
    ".......................oOOOOOOOOOOoooo..",
    ".......................Ooo.o.o.o.o.o....",
    "....................ooooooooooooooo.....",
    "....................ooooO...............",
    ".....................OOO................",
    "..................oooooO................",
    "..................ooooO.................",
    "...................OOO..................",
    "................oooooO..................",
    "................ooooO...................",
    ".................OOO....................",
    "..............oooooO....................",
    "..............ooooO.....................",
    "...............OOO......................",
    "...........oooooooO.....................",
    "............ooooooO.....................",
    "............OOOOO.......................",
    "..........oooooooO......................",
    "..........ooooooO.......................",
    "...........OOOOO........................",
    "........oooooooO........................",
    ".........ooooooO........................",
    ".........OOOOO..........................",
    ".......oooooooO.........................",
    ".......ooooooO..........................",
    "........OOOOO...........................",
    "......oooooooO..........................",
    "......ooooooO...........................",
    ".......OOOOO............................",
    "....oooooooO............................",
    ".....ooooooO............................",
    "......OOOOO.............................",
    "....oooooooO............................",
    "....ooooooO.............................",
    ".....OOOOO..............................",
    "...oooooooO.............................",
    "....ooooooO.............................",
    ".....OOOOO..............................",
    "..oooooooO..............................",
    "...ooooooO..............................",
    "....OOOOO...............................",
    "..oooooooO..............................",
    "...ooooooO..............................",
  ],
  titanosaur: [
    "............................oo..",
    "...........................oxoo.",
    "...........................o....",
    "..........................oo....",
    "..............ooo........oo.....",
    ".........oOoOoOoOoOoOoOoOo......",
    "......oOo..O.O.O.O.O.O..........",
    "...oOo.....O.O.O.O.O.O..........",
    "oOo........oo.......oo..........",
    "...........o.........o..........",
    "..........oo........oo..........",
  ],
  // A Baurusuchus-like skull: a deep snout and long blade teeth.
  crocSkull: [
    "...ooooooo............",
    ".ooooxxoooooooo.......",
    "oooooxxoooooooooooo...",
    "oooOOOOooxoOOooooooooo",
    "oOOOOOOOOOOOOOOOOOOOoo",
    ".O.O.O.O.O.O.O.O.O.O..",
    ".O..O..O..O..O..O.....",
    "ooooooooooooooooooo...",
    ".oooooooooooooooo.....",
  ],
  eggs: [
    ".oo..oo..oo.",
    "oooooooooooo",
    "oOOooOOooOOo",
    ".oo..oo..oo.",
  ],
  bone: [
    "o....o",
    ".oooo.",
    "o....o",
  ],
  // A trilobite from above: head shield with eyes and spines, segmented body, tail shield.
  trilobite: [
    "....ooooooo....",
    "..ooOOOOOOOoo..",
    ".oOOxOOoOOxOOo.",
    "oOOOOOoooOOOOOo",
    "o.OOOOoooOOOO.o",
    "o..oooOoOooo..o",
    "o.oOOOoooOOOo.o",
    "...oooOoOooo...",
    "..oOOOoooOOOo..",
    "...oooOoOooo...",
    "..oOOOoooOOOo..",
    "...oooOoOooo...",
    "...oOOoooOOo...",
    "....ooOoOoo....",
    ".....oOOOo.....",
    "......ooo......",
  ],
  // A griffinfly, the Permian's giant dragonfly, from above: four veined wings, a long abdomen.
  griffinfly: [
    ".....................o.....................",
    "....................xox....................",
    ".oooooooooooooo.....ooo.....oooooooooooooo.",
    ".OOoOOoOOoOOoOOoOoooooooooOoOOoOOoOOoOOoOO.",
    "....OOoOOoOOoOOoOOoOoooOoOOoOOoOOoOOoOO....",
    ".........oooooooooo.ooo.oooooooooo.........",
    "....ooooooOOoOOoOOoOOoOOoOOoOOoOOoooooo....",
    "..OoOOoOOoOOoOOoOOoO.O.OoOOoOOoOOoOOoOOoO..",
    "...oOOoOOoOOoOO......o......OOoOOoOOoOOo...",
    ".....................O.....................",
    ".....................o.....................",
    ".....................O.....................",
    ".....................o.....................",
    ".....................O.....................",
    ".....................o.....................",
    ".....................O.....................",
    ".....................o.....................",
    "....................o.o....................",
  ],
  mesosaurus: [
    "....................oo........",
    "........OoOoOoOoOoOoxooooooooo",
    "..OoOoOo.o.o.o.o.o.o.O.O.O.O..",
    "Oo.........o.......o..........",
    "..........oo......oo..........",
  ],
  leaf: [
    "..O..",
    ".OOO.",
    "OOoOO",
    "OOoOO",
    ".OoO.",
    ".OoO.",
    "..o..",
  ],
  fish: [
    "o..o.o.o...",
    ".ooooooooxo",
    "o..o.o.o...",
  ],
  // A floppy disk: the shutter, the label, the write-protect holes.
  floppy: [
    "oooOOOOOOoo..",
    "oooOOxxOOooo.",
    "oooOOxxOOoooo",
    "oooOOxxOOoooo",
    "oooOOOOOOoooo",
    "ooooooooooooo",
    "oOOOOOOOOOOOo",
    "oOoooooooooOo",
    "oOoOOOOOOOoOo",
    "oOoooooooooOo",
    "oOoOOOOOoooOo",
    "oOoooooooooOo",
    "xooooooooooox",
  ],
  // A monitor, its screen dark but for a prompt.
  crt: [
    "oooooooooooooooo",
    "oOOOOOOOOOOOOOOo",
    "oOxxxxxxxxxxxxOo",
    "oOxOxxxxxxxxxxOo",
    "oOxxOxxxxxxxxxOo",
    "oOxOxOOxxxxxxxOo",
    "oOxxxxxxxxxxxxOo",
    "oOxxxxxxxxxxxxOo",
    "oOOOOOOOOOOOOOOo",
    "oOOOOOOOOOOooOOo",
    "oooooooooooooooo",
    "......oooo......",
    "....oooooooo....",
  ],
  mouse: [
    ".........ooo.",
    "...oo...ooOoo",
    "..o..o.oooooo",
    "oo....o.oooo.",
  ],
};

export function fossilSize(kind: FossilKind): { width: number; height: number } {
  return { width: SPRITES[kind][0].length, height: SPRITES[kind].length };
}

/** No fossil comes closer to the grass than this many rows below the ground line. */
export const FOSSIL_TOP = 7;
/** The three depths the finds lie at, but for the giants rising from below: rows of a find's top. */
export const FOSSIL_LEVELS = [8, 15, 22] as const;
/**
 * Only the rising giants reach this row below the ground line: past it, at the smallest scale (2),
 * the timeline dots sit over the soil.
 */
export const FOSSIL_FLOOR = 31;
/**
 * World columns kept clear of fossils, so the banner's "scroll to walk" caption, centered on the
 * banner whatever its width, never sits on bone. (The stop counter has its own plate.)
 */
export const BANNER_CAPTION_CLEAR = [0, 410] as const;
/**
 * Where the stop counter can sit, in columns right of a stop's x: centered 80 to 115 columns right
 * of him at a stop, depending on the screen, and up to 30 columns either side of that at the
 * smallest scale. A giant stays out of it; just under a building, or on the road between places, is
 * clear.
 */
export const COUNTER_REACH = [50, 145] as const;

type Point = { place: Place; x: number };
type Placement = { kind: FossilKind; x: number | undefined; depth: number };

/** Columns in from a building's x for a find lying just under it, where no stop counter reaches. */
const UNDER = 3;

/** The fossils under a route of stops, left to right: placed by hand, a few per screen. */
export function fossilsAlong(points: readonly Point[]): Fossil[] {
  const stopsIn = (place: Place) => points.filter((point) => point.place === place).map((point) => point.x);
  const [rioPreto, campinas, road] = [stopsIn("rio-preto"), stopsIn("campinas"), stopsIn("road")];
  const plus = (x: number | undefined, dx: number) => (x === undefined ? undefined : x + dx);
  const [shallow, middle, deep] = FOSSIL_LEVELS;
  /** A rising giant's top: its body runs on past the bottom of the screen, at walk height. */
  const rising = (kind: FossilKind) => GROUND_DEPTH - fossilSize(kind).height;

  const placements: Placement[] = [
    // The road out of the hometown, past what the banner shows: the banner's soil stays bare.
    { kind: "titanosaur", x: 720, depth: shallow },
    { kind: "bone", x: 880, depth: middle },
    // Rio Preto: the croc skull under ETEC, the tyrannosaur's head rising under TCC (it starts a
    // little before the building, still past ETEC's counter, to be as big as the gap allows).
    { kind: "crocSkull", x: plus(rioPreto[0], UNDER), depth: middle },
    { kind: "tyrannosaur", x: plus(rioPreto.at(-1), -4), depth: rising("tyrannosaur") },
    // The road to Campinas: eggs.
    { kind: "eggs", x: plus(rioPreto.at(-1), 180), depth: deep },
    // Campinas: Mesosaurus under Unicamp (Symtropy's foundation fills the soil next door), the trilobite under EvidenceOne,
    // the griffinfly under Doctor Assistant.
    { kind: "mesosaurus", x: plus(campinas[0], UNDER), depth: shallow },
    { kind: "fish", x: plus(campinas[2], 8), depth: deep },
    { kind: "trilobite", x: plus(campinas[4], UNDER), depth: middle },
    { kind: "griffinfly", x: plus(campinas[5], UNDER), depth: shallow },
    { kind: "leaf", x: plus(campinas[6], 10), depth: shallow },
    // And at Campinas's end, under IlexInventory, a sauropod rising from below.
    { kind: "sauropod", x: plus(campinas.at(-1), UNDER), depth: rising("sauropod") },
    // The road to São Paulo, past its halfway point: the newest layer.
    { kind: "floppy", x: plus(campinas.at(-1), 360), depth: shallow },
    { kind: "crt", x: plus(campinas.at(-1), 440), depth: middle },
    { kind: "mouse", x: plus(campinas.at(-1), 520), depth: deep },
    { kind: "floppy", x: plus(road[0], 170), depth: middle },
  ];
  return placements.filter((f): f is Fossil => f.x !== undefined).sort((a, b) => a.x - b.x);
}

/** The fossil bed, moving with the ground. */
export function fossilsLayer(points: readonly Point[]): Layer {
  const fossils = fossilsAlong(points);
  return {
    name: "fossils",
    factor: 1,
    draw({ left, artWidth, horizon }): DrawOp[] {
      return fossils
        .filter((f) => f.x + fossilSize(f.kind).width > left && f.x < left + artWidth)
        .flatMap((f) => spriteOps(SPRITES[f.kind], COLORS, f.x - left, horizon + f.depth));
    },
  };
}
