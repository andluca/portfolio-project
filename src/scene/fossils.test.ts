import { describe, expect, it } from "vitest";
import { walkStops } from "@/domain/stops";
import { placeSpans, placeStops, ROAD_GAP } from "@/domain/world";
import { palette } from "@/styles/tokens";
import { buildingsFrom } from "./buildings";
import {
  BANNER_CAPTION_CLEAR,
  COUNTER_REACH,
  FOSSIL_FLOOR,
  FOSSIL_LEVELS,
  FOSSIL_TOP,
  fossilsAlong,
  fossilsLayer,
  fossilSize,
  type Fossil,
  type FossilKind,
} from "./fossils";
import { GROUND_DEPTH, layerFrame } from "./layer";
import { BANNER_VIEW } from "./world";

// Issue 010: fossils in the soil under the walk, after the rocks the route really crosses: the
// Late Cretaceous Bauru Group under the hometown and Rio Preto, the Paleozoic of the Paraná Basin
// around Campinas, and petrified tech toward São Paulo. André: few of them, mostly giants and
// mediums, and the head and neck of a giant rising from below the screen, its body out of sight.

const buildings = buildingsFrom(placeStops(walkStops));
const fossils = fossilsAlong(buildings);
const spans = placeSpans(buildings);
const span = (place: string) => spans.find((s) => s.place === place)!;
const kindsWhere = (test: (f: Fossil) => boolean) => new Set(fossils.filter(test).map((f) => f.kind));
const right = (f: Fossil) => f.x + fossilSize(f.kind).width;
const bottom = (f: Fossil) => f.depth + fossilSize(f.kind).height;
const area = (f: Fossil) => fossilSize(f.kind).width * fossilSize(f.kind).height;
const overlaps = (f: Fossil, [from, to]: readonly [number, number]) => f.x < to && right(f) > from;

const CRETACEOUS: FossilKind[] = ["tyrannosaur", "titanosaur", "crocSkull", "eggs", "bone"];
/** Campinas: the Paleozoic, and (André's pick) a sauropod rising at the city's end. */
const CAMPINAS: FossilKind[] = ["trilobite", "griffinfly", "mesosaurus", "leaf", "fish", "sauropod"];
const TECH: FossilKind[] = ["floppy", "crt", "mouse"];
const RISERS: FossilKind[] = ["tyrannosaur", "sauropod"];
const GIANTS: FossilKind[] = [...RISERS, "trilobite", "griffinfly"];
/** Small finds: a bone, a fish, a leaf. */
const SMALL_AREA = 60;

describe("fossilsAlong", () => {
  const campinas = span("campinas");
  const road = span("road");

  // The dinosaurs run until the road reaches Campinas; the tech begins halfway down the road out of it.
  it("lays dinosaurs under the hometown, Rio Preto and the road on: the tyrannosaur, the croc skull", () => {
    const kinds = kindsWhere((f) => right(f) <= campinas.from);
    expect([...kinds].every((kind) => CRETACEOUS.includes(kind))).toBe(true);
    for (const kind of ["tyrannosaur", "crocSkull"] as const) expect(kinds).toContain(kind);
  });

  it("lays a trilobite, a griffinfly, Mesosaurus and a rising sauropod under Campinas", () => {
    const kinds = kindsWhere((f) => f.x >= campinas.from && right(f) <= campinas.to + 50);
    expect([...kinds].every((kind) => CAMPINAS.includes(kind))).toBe(true);
    for (const kind of ["trilobite", "griffinfly", "mesosaurus", "sauropod"] as const) expect(kinds).toContain(kind);
  });

  it("lays petrified tech toward São Paulo: a floppy disk, a monitor", () => {
    const kinds = kindsWhere((f) => f.x >= road.from - ROAD_GAP / 2);
    expect([...kinds].every((kind) => TECH.includes(kind))).toBe(true);
    for (const kind of ["floppy", "crt"] as const) expect(kinds).toContain(kind);
  });

  it("raises giants' heads and necks from below: their bodies run on past the bottom of the screen", () => {
    for (const kind of RISERS) {
      const riser = fossils.filter((f) => f.kind === kind);
      expect(riser).toHaveLength(1);
      expect(bottom(riser[0])).toBe(GROUND_DEPTH);
    }
  });

  it("lays every other find at one of three depths, above the timeline dots", () => {
    const others = fossils.filter((f) => !RISERS.includes(f.kind));
    expect(new Set(others.map((f) => f.depth))).toEqual(new Set(FOSSIL_LEVELS));
    for (const f of others) expect(bottom(f)).toBeLessThanOrEqual(FOSSIL_FLOOR);
  });

  it("keeps the soil uncluttered: mostly giants and mediums, a few at a time", () => {
    const small = fossils.filter((f) => area(f) < SMALL_AREA);
    expect(small.length).toBeLessThan(fossils.length / 2);
    for (const f of fossils) expect(fossils.filter((other) => overlaps(other, [f.x, f.x + 480])).length).toBeLessThanOrEqual(4);
  });

  it("keeps the giants clear of the stop counter, which would hide them", () => {
    for (const f of fossils.filter((f) => GIANTS.includes(f.kind))) {
      for (const { x } of buildings) expect(overlaps(f, [x + COUNTER_REACH[0], x + COUNTER_REACH[1]])).toBe(false);
    }
  });

  it("never puts one under the banner's caption", () => {
    for (const f of fossils) expect(overlaps(f, BANNER_CAPTION_CLEAR)).toBe(false);
  });

  it("doesn't pile them on top of each other", () => {
    fossils.forEach((a, i) =>
      fossils.slice(i + 1).forEach((b) => {
        const apart = right(a) + 2 <= b.x || right(b) + 2 <= a.x || bottom(a) + 1 <= b.depth || bottom(b) + 1 <= a.depth;
        expect(apart).toBe(true);
      }),
    );
  });
});

describe("fossilsLayer", () => {
  const layer = fossilsLayer(buildings);
  const grid = { artWidth: 480, artHeight: 270 };

  it("draws them in bone, with dark hollows, at whole pixels in the soil", () => {
    for (const x of [600, 1100, 1450, 2300, 3200]) {
      const frame = layerFrame(grid, 0, { camera: { x, y: 0 } }, layer.factor);
      const ops = layer.draw(frame);

      expect(ops.length).toBeGreaterThan(0);
      for (const op of ops) {
        expect(["bone", "boneShade", "groundDark"]).toContain(op.color);
        expect(palette).toHaveProperty(op.color);
        expect([op.x, op.y, op.width, op.height].every(Number.isInteger)).toBe(true);
        expect(op.y).toBeGreaterThanOrEqual(frame.horizon + FOSSIL_TOP);
        expect(op.y + op.height).toBeLessThanOrEqual(frame.horizon + GROUND_DEPTH);
      }
    }
  });

  it("shows nothing under the banner's caption", () => {
    for (const artWidth of [130, 480, 688]) {
      const frame = layerFrame({ artWidth, artHeight: 270 }, 0, BANNER_VIEW, layer.factor);
      const center = artWidth / 2;
      expect(layer.draw(frame).some((op) => op.x < center + 30 && op.x + op.width > center - 30)).toBe(false);
    }
  });
});
