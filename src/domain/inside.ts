import type { Locale } from "@/content/locales";
import { PAGE_PATHS } from "@/content/pages";
import type { Stop } from "@/content/schema";
import { ui } from "@/content/ui";
import { insidePath } from "./inside-path";
import { localePath } from "./locale";
import { siteName } from "./site-name";
import { stopCounter } from "./stop-counter";
import { stopView } from "./stop-view";

export { insidePath, stopFromHash } from "./inside-path";

/** The page inside a stop's building (spec §3.6), in one locale. */
export type InsideView = {
  id: string;
  name: string;
  role: string;
  when: string;
  /** Where on the walk it is, as the walk's counter says it. */
  counter: string;
  place: string;
  highlights: readonly { value: string; label: string }[];
  /** One entry per paragraph. */
  story: readonly string[];
  /** Its own site, named by its address, if it has a public one. */
  site?: { href: string; name: string };
  /** Back to the walk, at this stop. */
  back: string;
  /** The next stop on the walk that has a page, if there is one. */
  next?: { name: string; path: string };
};

/** Every stop with a page inside its building, in walk order. */
export function insideStops(walk: readonly Stop[]): Stop[] {
  return walk.filter((stop) => stop.inside);
}

/** Its page, for a stop that has one; `walk` is every stop in walk order. */
export function insideView(stop: Stop, walk: readonly Stop[], locale: Locale): InsideView {
  const view = stopView(stop, locale);
  const index = walk.indexOf(stop);
  const next = walk.slice(index + 1).find((later) => later.inside);
  const site = stop.inside?.site;
  return {
    id: stop.id,
    name: view.name,
    role: view.role,
    when: view.when,
    counter: stopCounter(index + 1, walk.length, locale),
    place: ui[locale].places[stop.place],
    highlights: (stop.inside?.highlights ?? []).map(({ value, label }) => ({ value: value[locale], label: label[locale] })),
    story: (stop.inside?.story ?? []).map((paragraph) => paragraph[locale]),
    ...(site && { site: { href: site, name: siteName(site) } }),
    back: `${localePath(locale, PAGE_PATHS.home)}#${stop.id}`,
    ...(next && { next: { name: stopView(next, locale).name, path: insidePath(next.id, locale) } }),
  };
}
