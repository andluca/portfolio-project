import type { Stop } from "@/content/schema";

/**
 * The quick view's lists (spec §3.4), newest first: where he worked and where he studied, each stop
 * with a result to tell. Projects have their neighborhood, and Next is an invitation, not history.
 */
export function history(walk: readonly Stop[], kind: "work" | "education"): Stop[] {
  return walk.filter((stop) => stop.kind === kind && stop.result).toReversed();
}
