import { describe, expect, it } from "vitest";
import { assertStatRefs, monthIndex, ProfileSchema, StopSchema } from "./schema";

const text = (en: string) => ({ en, pt: `${en} (pt)` });

function makeStop(overrides: Record<string, unknown> = {}) {
  return {
    id: "acme",
    org: "Acme",
    kind: "work",
    emphasis: "regular",
    place: "campinas",
    start: "2024-08",
    end: "2025-06",
    role: text("engineer"),
    summary: text("Did things."),
    details: text("Did more things."),
    tags: ["TypeScript"],
    ...overrides,
  };
}

const stat = { value: text("1"), label: text("thing") };

describe("StopSchema", () => {
  it("rejects a stop without a known place", () => {
    expect(StopSchema.safeParse(makeStop({ place: undefined })).success).toBe(false);
    expect(StopSchema.safeParse(makeStop({ place: "sao-paulo" })).success).toBe(false);
  });

  it("accepts a valid stop", () => {
    expect(StopSchema.safeParse(makeStop()).success).toBe(true);
  });

  it("accepts year-only dates and an ongoing end", () => {
    expect(StopSchema.safeParse(makeStop({ start: "2026", end: "now" })).success).toBe(true);
  });

  it("rejects a malformed date", () => {
    expect(StopSchema.safeParse(makeStop({ start: "08/2024" })).success).toBe(false);
    expect(StopSchema.safeParse(makeStop({ start: "2024-13" })).success).toBe(false);
  });

  it("accepts a year-only end in the same year as the start", () => {
    expect(StopSchema.safeParse(makeStop({ start: "2024-08", end: "2024" })).success).toBe(true);
  });

  it("rejects an end before the start", () => {
    expect(StopSchema.safeParse(makeStop({ start: "2025-06", end: "2024-08" })).success).toBe(false);
  });

  it("allows stats only on landmarks, up to three", () => {
    expect(StopSchema.safeParse(makeStop({ stats: [stat] })).success).toBe(false);
    expect(StopSchema.safeParse(makeStop({ emphasis: "landmark", stats: [stat, stat, stat] })).success).toBe(true);
    expect(
      StopSchema.safeParse(makeStop({ emphasis: "landmark", stats: [stat, stat, stat, stat] })).success,
    ).toBe(false);
  });

  // Spec §3.6: a stop with a building can have a page inside it.
  describe("inside page", () => {
    const inside = { highlights: [stat, stat, stat, stat], story: [text("First."), text("Second.")] };

    it("accepts up to four highlights and a story in paragraphs", () => {
      expect(StopSchema.safeParse(makeStop({ inside })).success).toBe(true);
      expect(StopSchema.safeParse(makeStop({ inside: { ...inside, highlights: [...inside.highlights, stat] } })).success).toBe(false);
    });

    it("needs at least one paragraph of story", () => {
      expect(StopSchema.safeParse(makeStop({ inside: { ...inside, story: [] } })).success).toBe(false);
    });

    it("has no page at the Next stop, which has no building", () => {
      expect(StopSchema.safeParse(makeStop({ kind: "next", inside })).success).toBe(false);
    });
  });

  it("rejects unknown fields, so typos in content fail loudly", () => {
    expect(StopSchema.safeParse(makeStop({ sumary: text("typo") })).success).toBe(false);
  });

  it("requires every localized field in both locales, non-empty", () => {
    expect(StopSchema.safeParse(makeStop({ summary: { en: "Hi" } })).success).toBe(false);
    expect(StopSchema.safeParse(makeStop({ summary: { en: "Hi", pt: "" } })).success).toBe(false);
  });
});

describe("monthIndex", () => {
  it("reads a year-only date as January when it starts and December when it ends", () => {
    expect(monthIndex("2024", "start")).toBe(monthIndex("2024-01", "start"));
    expect(monthIndex("2024", "end")).toBe(monthIndex("2024-12", "end"));
  });

  it("orders months within and across years", () => {
    expect(monthIndex("2024-12", "start")).toBeLessThan(monthIndex("2025-01", "start"));
  });
});

function makeProfile(overrides: Record<string, unknown> = {}) {
  const link = { href: "#" };
  return {
    name: "A",
    role: text("role"),
    summary: text("summary"),
    email: "a@example.com",
    quickStats: [
      { stop: "acme", stat: 0 },
      { stop: "acme", stat: 1 },
      { stop: "acme", stat: 2 },
    ],
    links: { linkedin: link, github: link },
    resume: { en: link, pt: link },
    ...overrides,
  };
}

describe("ProfileSchema", () => {
  it("accepts a valid profile", () => {
    expect(ProfileSchema.safeParse(makeProfile()).success).toBe(true);
  });

  it("rejects an invalid email", () => {
    expect(ProfileSchema.safeParse(makeProfile({ email: "not-an-email" })).success).toBe(false);
  });

  it("needs exactly three quick-view stats", () => {
    expect(ProfileSchema.safeParse(makeProfile({ quickStats: [{ stop: "acme", stat: 0 }] })).success).toBe(false);
  });
});

describe("assertStatRefs", () => {
  const landmark = StopSchema.parse(makeStop({ emphasis: "landmark", stats: [stat, stat, stat] }));
  const profile = ProfileSchema.parse(makeProfile());

  it("passes when every quick stat points at a real stop stat", () => {
    expect(assertStatRefs(profile, [landmark])).toBe(profile);
  });

  it("throws when a quick stat points at a missing stat", () => {
    const broken = { ...profile, quickStats: [{ stop: "acme", stat: 7 }, ...profile.quickStats.slice(1)] };
    expect(() => assertStatRefs(broken, [landmark])).toThrow(/acme\[7\]/);
  });
});
