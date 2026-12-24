import type { Locale } from "@/content/locales";
import { localePath } from "./locale";

/** A stop's page in the default locale. */
export const stopPath = (id: string) => `/stops/${id}`;

/** The path of the page inside a stop's building (spec §3.6), e.g. /stops/etec or /pt/stops/etec. */
export function insidePath(id: string, locale: Locale): string {
  return localePath(locale, stopPath(id));
}

/** The walk's stop a URL hash names (a stop page's link back, `#etec`), or -1. */
export function stopFromHash(hash: string, ids: readonly string[]): number {
  return hash.startsWith("#") ? ids.indexOf(hash.slice(1)) : -1;
}
