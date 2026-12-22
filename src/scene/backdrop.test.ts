import { describe, expect, it } from "vitest";
import { walkStops } from "@/domain/stops";
import { placeStops } from "@/domain/world";
import type { PaletteColor } from "./draw-op";
import { buildingsFrom } from "./buildings";
import type { WorldView } from "./layer";
import { paintGrid } from "./testing";
import { BANNER_VIEW, createWorld, walkView } from "./world";

// Issue 010: the horizon follows André's career. The banner shows the hometown; ETEC and the TCC
// stand in São José do Rio Preto; every experience from Unicamp on stands in Campinas; Next opens
// onto fields and a highway, with São Paulo far away as the next destination.

const placed = placeStops(walkStops);
const world = createWorld(buildingsFrom(placed));
const grid = { artWidth: 480, artHeight: 270 };

const standingAt = (id: string): WorldView => {
  const stop = placed.find((p) => p.stop.id === id);
  if (!stop) throw new Error(`no stop ${id}`);
  return walkView(grid, { x: stop.x, mode: "idle", facing: "right" });
};
const colorsSeen = (view: WorldView): Set<PaletteColor | undefined> => new Set(paintGrid(world.draw(grid, 0, view), grid).flat());

const RIO_PRETO: PaletteColor[] = ["swiftBrick", "concrete"];
const CAMPINAS_SKYLINE: PaletteColor[] = ["hazeBlue", "hazePale", "hazeSteel"];
const campinasStops = placed.filter((p) => p.stop.place === "campinas").map((p) => p.stop.id);

describe("the horizon along the career", () => {
  it("shows the hometown on the banner, with no city yet", () => {
    const seen = colorsSeen(BANNER_VIEW);
    expect(seen.has("church")).toBe(true);
    expect(seen.has("swiftBrick")).toBe(false);
    expect(seen.has("spHaze")).toBe(false);
  });

  it.each(["etec", "tcc"])("puts São José do Rio Preto behind %s: the Swift, the cathedral, the Represa", (id) => {
    const seen = colorsSeen(standingAt(id));
    for (const color of [...RIO_PRETO, "lake" as const]) expect(seen.has(color), color).toBe(true);
  });

  it.each(campinasStops)("puts Campinas behind %s, and Rio Preto out of sight", (id) => {
    const seen = colorsSeen(standingAt(id));
    expect(CAMPINAS_SKYLINE.some((color) => seen.has(color))).toBe(true);
    expect(seen.has("swiftBrick")).toBe(false);
  });

  it("opens Next onto fields and a highway, with São Paulo far on the horizon", () => {
    const seen = colorsSeen(standingAt("next"));
    expect(seen.has("signGreen")).toBe(true);
    expect(seen.has("spHaze")).toBe(true);
  });

  it("keeps São Paulo out of sight while the walk is still in Campinas", () => {
    expect(colorsSeen(standingAt("unicamp")).has("spHaze")).toBe(false);
  });
});
