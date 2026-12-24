import { describe, expect, it } from "vitest";
import { profile } from "@/content/profile";
import type { Stop } from "@/content/schema";
import { resolveQuickStats, timeline } from "./quick";
import { walkStops } from "./stops";

describe("resolveQuickStats", () => {
  it("returns each referenced stat with its value, label and organization, in order", () => {
    expect(resolveQuickStats(profile, walkStops, "en")).toEqual([
      { value: "1,000", label: "users", org: "EvidenceOne" },
      { value: "22→0", label: "stuck reports a week", org: "Doctor Assistant" },
      { value: "1.1M", label: "events, 0 failed", org: "Doctor Assistant" },
    ]);
  });

  it("uses the locale's value and label", () => {
    expect(resolveQuickStats(profile, walkStops, "pt")[2]).toEqual({
      value: "1,1M",
      label: "eventos, 0 falhas",
      org: "Doctor Assistant",
    });
  });
});

describe("timeline", () => {
  it("lists past stops newest first, without the Next invitation", () => {
    const ids = timeline(walkStops).map((s) => s.id);
    expect(ids[0]).toBe("ilexinventory");
    expect(ids.at(-1)).toBe("etec");
    expect(ids).not.toContain("next");
    expect(ids).toHaveLength(walkStops.length - 1);
  });

  it("leaves its input untouched", () => {
    const stops: Stop[] = [...walkStops];
    timeline(stops);
    expect(stops).toEqual(walkStops);
  });
});
