import { z } from "zod";

const nonEmpty = z.string().trim().min(1);

/** A string in every locale. */
export const Localized = z.object({ en: nonEmpty, pt: nonEmpty }).strict();
export type Localized = z.infer<typeof Localized>;

/** `YYYY` or `YYYY-MM`. */
export const YearMonth = z.string().regex(/^\d{4}(-(0[1-9]|1[0-2]))?$/, "expected YYYY or YYYY-MM");

/**
 * Months since year 0, for ordering. A year-only date is January as a start
 * and December as an end ("2027" ends through 2027).
 */
export function monthIndex(date: string, edge: "start" | "end"): number {
  const [year, month] = date.split("-").map(Number);
  return year * 12 + (month ?? (edge === "start" ? 1 : 12)) - 1;
}

export const Stat = z.object({ value: Localized, label: Localized }).strict();

const MAX_HIGHLIGHTS = 4;
/**
 * The page inside a stop's building (spec §3.6): up to four highlights (a value and what it's for,
 * like a stat), the story, one entry per paragraph, and the stop's own site when it has a public one.
 * More fields come as other stops need them.
 */
export const Inside = z.object({ highlights: z.array(Stat).max(MAX_HIGHLIGHTS), story: z.array(Localized).min(1), site: z.url().optional() }).strict();

export const STOP_KINDS = ["education", "work", "project", "research", "next"] as const;
export const EMPHASES = ["landmark", "regular", "minor"] as const;
/** Where a stop happened, which sets the city on the horizon behind it (issue 010). The road leads past the last city. */
export const PLACES = ["rio-preto", "campinas", "road"] as const;
export type Place = (typeof PLACES)[number];
const MAX_STATS = 3;
const QUICK_STAT_COUNT = 3;

export const StopSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    org: nonEmpty.optional(),
    /** For a stop that isn't an organization (the projects' neighborhood). */
    name: Localized.optional(),
    kind: z.enum(STOP_KINDS),
    emphasis: z.enum(EMPHASES),
    place: z.enum(PLACES),
    start: YearMonth,
    end: z.union([YearMonth, z.literal("now")]).optional(),
    isDatePlaceholder: z.boolean().optional(),
    /** Said instead of the dates, where they only place the stop on the walk. */
    when: Localized.optional(),
    role: Localized,
    summary: Localized,
    /** The Next stop's invitation in words. A stop's long read is `inside.story`. */
    details: Localized.optional(),
    stats: z.array(Stat).max(MAX_STATS).optional(),
    inside: Inside.optional(),
  })
  .strict()
  .refine((s) => !s.end || s.end === "now" || monthIndex(s.end, "end") >= monthIndex(s.start, "start"), {
    message: "end is before start",
    path: ["end"],
  })
  .refine((s) => !s.stats || s.emphasis === "landmark", {
    message: "only landmarks have stats",
    path: ["stats"],
  })
  .refine((s) => !s.inside || s.kind !== "next", {
    message: "the Next stop has no building to go inside",
    path: ["inside"],
  });
export type Stop = z.infer<typeof StopSchema>;

export const StopsSchema = z.array(StopSchema);

/** The buildings a project can have in the neighborhood (scene/neighborhood/buildings); a house, in its own color, if it doesn't say. */
export const PROJECT_BUILDINGS = ["house", "shop", "warehouse", "observatory", "studio", "venue", "petHouse", "cinema", "lab"] as const;
export type ProjectBuilding = (typeof PROJECT_BUILDINGS)[number];
/** Where a project's link goes. A site is named by its address, the rest in ui.ts. */
export const PROJECT_LINKS = ["site", "code", "server", "client", "npm"] as const;

/** A project in the neighborhood (spec §3.8). */
export const ProjectSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    name: nonEmpty,
    start: YearMonth,
    building: z.enum(PROJECT_BUILDINGS).default("house"),
    summary: Localized,
    tags: z.array(nonEmpty),
    /** The first is the one its door leads to. */
    links: z.array(z.object({ kind: z.enum(PROJECT_LINKS), href: z.url() }).strict()).min(1),
  })
  .strict();
export type Project = z.infer<typeof ProjectSchema>;

export const ProjectsSchema = z.array(ProjectSchema).min(1);

/** Points at one stat of one stop, so the quick view reuses stop numbers instead of copying them. */
export const StatRef = z.object({ stop: nonEmpty, stat: z.number().int().min(0) }).strict();

/** A link whose real target André hasn't provided yet still renders, marked as a placeholder. */
const Link = z.object({ href: nonEmpty, isPlaceholder: z.boolean().optional() }).strict();

export const ProfileSchema = z
  .object({
    name: nonEmpty,
    role: Localized,
    summary: Localized,
    email: z.email(),
    quickStats: z.array(StatRef).length(QUICK_STAT_COUNT),
    links: z.object({ linkedin: Link, github: Link }).strict(),
    resume: z.object({ en: Link, pt: Link }).strict(),
  })
  .strict();
export type Profile = z.infer<typeof ProfileSchema>;

/** Fails at import (and so at build) if a quick-view stat points at a stop or stat that doesn't exist. */
export function assertStatRefs(profile: Profile, stops: readonly Stop[]): Profile {
  for (const ref of profile.quickStats) {
    const stop = stops.find((s) => s.id === ref.stop);
    if (!stop?.stats?.[ref.stat]) throw new Error(`quick stat ${ref.stop}[${ref.stat}] doesn't exist`);
  }
  return profile;
}
