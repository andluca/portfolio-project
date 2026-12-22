import type { Stop } from "@/content/schema";

/** A valid stop with neutral text; override only what the test is about. */
export function makeStop(overrides: Partial<Stop> = {}): Stop {
  const t = { en: "x", pt: "x" };
  return {
    id: "s",
    kind: "work",
    emphasis: "regular",
    place: "campinas",
    start: "2024-01",
    role: t,
    summary: t,
    details: t,
    tags: [],
    ...overrides,
  };
}
