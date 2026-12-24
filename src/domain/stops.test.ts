import { describe, expect, it } from "vitest";
import { makeStop } from "@/test/factories";
import { chronological, formatWhen, stopLabel, walkStops } from "./stops";

describe("chronological", () => {
  it("orders stops by start date", () => {
    const stops = [
      makeStop({ id: "c", start: "2025-06" }),
      makeStop({ id: "a", start: "2023-03" }),
      makeStop({ id: "b", start: "2024-08" }),
    ];
    expect(chronological(stops).map((s) => s.id)).toEqual(["a", "b", "c"]);
  });

  it("places a year-only start at January of that year", () => {
    const stops = [makeStop({ id: "may", start: "2026-05" }), makeStop({ id: "year", start: "2026" })];
    expect(chronological(stops).map((s) => s.id)).toEqual(["year", "may"]);
  });

  it("keeps the given order for stops starting the same month", () => {
    const stops = [makeStop({ id: "first" }), makeStop({ id: "second" })];
    expect(chronological(stops).map((s) => s.id)).toEqual(["first", "second"]);
  });

  it("returns a new array without touching its input", () => {
    const stops = [makeStop({ id: "b", start: "2025" }), makeStop({ id: "a", start: "2024" })];
    chronological(stops);
    expect(stops.map((s) => s.id)).toEqual(["b", "a"]);
  });
});

describe("formatWhen", () => {
  it("formats a closed range with month names per locale", () => {
    const stop = makeStop({ start: "2024-08", end: "2025-06" });
    expect(formatWhen(stop, "en")).toBe("Aug 2024 – Jun 2025");
    expect(formatWhen(stop, "pt")).toBe("ago 2024 – jun 2025");
  });

  it("shows a year-only end as just the year", () => {
    expect(formatWhen(makeStop({ start: "2023-03", end: "2027" }), "en")).toBe("Mar 2023 – 2027");
  });

  it("says now for ongoing stops", () => {
    const stop = makeStop({ start: "2025-10", end: "now" });
    expect(formatWhen(stop, "en")).toBe("Oct 2025 – now");
    expect(formatWhen(stop, "pt")).toBe("out 2025 – atual");
  });

  it("shows an open-ended arrow for the Next stop", () => {
    expect(formatWhen(makeStop({ kind: "next", start: "2027" }), "en")).toBe("2027 →");
  });

  it("shows a single date for a stop without an end", () => {
    expect(formatWhen(makeStop({ kind: "project", start: "2026-07" }), "en")).toBe("Jul 2026");
  });

  it("says its own words where a stop has them, instead of its dates", () => {
    expect(formatWhen(makeStop({ start: "2026-06", when: { en: "2024 – now", pt: "2024 – atual" } }), "pt")).toBe("2024 – atual");
  });

  it("shows a visible placeholder instead of placeholder dates", () => {
    const stop = makeStop({ start: "2020", end: "2022", isDatePlaceholder: true });
    expect(formatWhen(stop, "en")).toBe("[dates]");
    expect(formatWhen(stop, "pt")).toBe("[datas]");
  });
});

describe("walkStops", () => {
  it("walks the career in date order, from ETEC to Next", () => {
    expect(walkStops.map((s) => s.id)).toEqual([
      "etec",
      "tcc",
      "unicamp",
      "symtropy",
      "advolve",
      "all-tax",
      "evidenceone",
      "doctor-assistant",
      "projects",
      "next",
    ]);
  });
});

describe("stopLabel", () => {
  it("names a stop by its organization and role, so two stops at one place stay apart", () => {
    const unicamp = makeStop({ org: "Unicamp", role: { en: "BSc computer science", pt: "bacharelado" } });

    expect(stopLabel(unicamp, "en")).toBe("Unicamp · BSc computer science");
    expect(stopLabel(unicamp, "pt")).toBe("Unicamp · bacharelado");
  });

  it("uses its own name for a stop that has one and no organization", () => {
    expect(stopLabel(makeStop({ org: undefined, name: { en: "Projects", pt: "Projetos" }, role: { en: "a neighborhood", pt: "um bairro" } }), "pt")).toBe("Projetos · um bairro");
  });

  it("uses the role alone for a stop without an organization", () => {
    expect(stopLabel(makeStop({ org: undefined, role: { en: "the rest of the horizon", pt: "o resto" } }), "en")).toBe("the rest of the horizon");
  });
});
