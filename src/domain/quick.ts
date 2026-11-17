import type { Locale } from "@/content/locales";
import type { Profile, Stop } from "@/content/schema";

export type QuickStat = { value: string; label: string; org: string };

/** The quick view's stat tiles, read from the stops they belong to. */
export function resolveQuickStats(profile: Profile, stops: readonly Stop[], locale: Locale): QuickStat[] {
  return profile.quickStats.flatMap(({ stop: id, stat: index }) => {
    const stop = stops.find((s) => s.id === id);
    const stat = stop?.stats?.[index];
    return stop && stat ? [{ value: stat.value[locale], label: stat.label[locale], org: stop.org ?? "" }] : [];
  });
}

/** Past stops, newest first. The Next stop is an invitation, not history. */
export function timeline(walk: readonly Stop[]): Stop[] {
  return walk.filter((s) => s.kind !== "next").toReversed();
}
