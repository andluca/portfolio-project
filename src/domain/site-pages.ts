import { LOCALES } from "@/content/locales";
import { PAGE_PATHS } from "@/content/pages";
import type { Stop } from "@/content/schema";
import { insideStops } from "./inside";
import { stopPath } from "./inside-path";
import { alternates, localePath } from "./locale";

/** Every page of the site in every language, for the sitemap: its path, and the same page in each language. */
export function sitePages(walk: readonly Stop[]): { path: string; languages: Record<string, string> }[] {
  const paths = [...Object.values(PAGE_PATHS), ...insideStops(walk).map(({ id }) => stopPath(id))];
  return paths.flatMap((path) => LOCALES.map((locale) => ({ path: localePath(locale, path), languages: alternates(path) })));
}
