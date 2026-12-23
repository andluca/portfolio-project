import type { Locale } from "@/content/locales";
import { pageMeta } from "@/content/meta";
import { PAGE_PATHS, type PageId } from "@/content/pages";
import type { Stop } from "@/content/schema";
import { profile } from "@/content/profile";
import { insidePath } from "./inside-path";
import { alternates, localePath } from "./locale";
import { stopView } from "./stop-view";

/** Plain shape, structurally a Next `Metadata`, so domain stays framework-free. */
export type PageMetadata = {
  title: string;
  description: string;
  alternates: { canonical: string; languages: Record<string, string> };
};

export function pageMetadata(locale: Locale, page: PageId): PageMetadata {
  const path = PAGE_PATHS[page];
  const { title, description } = pageMeta[locale][page];
  return {
    title,
    description,
    alternates: { canonical: localePath(locale, path), languages: alternates(path) },
  };
}

/** The page inside a stop's building (spec §3.6): named after the stop, described by its summary. */
export function insideMetadata(stop: Stop, locale: Locale): PageMetadata {
  const view = stopView(stop, locale);
  return {
    title: `${view.name} — ${profile.name}`,
    description: view.summary,
    alternates: { canonical: insidePath(stop.id, locale), languages: alternates(`/stops/${stop.id}`) },
  };
}
