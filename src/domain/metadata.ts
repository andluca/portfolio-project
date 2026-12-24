import type { Locale } from "@/content/locales";
import { pageMeta } from "@/content/meta";
import { PAGE_PATHS, type PageId } from "@/content/pages";
import type { Stop } from "@/content/schema";
import { profile } from "@/content/profile";
import { stopPath } from "./inside-path";
import { alternates, localePath } from "./locale";
import { stopView } from "./stop-view";

/** Plain shape, structurally a Next `Metadata`, so domain stays framework-free. */
export type PageMetadata = {
  title: string;
  description: string;
  alternates: { canonical: string; languages: Record<string, string> };
  /** What a shared link shows; its picture is the route's own `opengraph-image`. */
  openGraph: { type: "website"; siteName: string; locale: string; url: string; title: string; description: string };
  twitter: { card: "summary_large_image" };
};

const OPEN_GRAPH_LOCALE: Record<Locale, string> = { en: "en_US", pt: "pt_BR" };

/** A page's metadata from its text and its path in the default locale. */
function metadataFor(locale: Locale, path: string, { title, description }: { title: string; description: string }): PageMetadata {
  const url = localePath(locale, path);
  return {
    title,
    description,
    alternates: { canonical: url, languages: alternates(path) },
    openGraph: { type: "website", siteName: profile.name, locale: OPEN_GRAPH_LOCALE[locale], url, title, description },
    twitter: { card: "summary_large_image" },
  };
}

export function pageMetadata(locale: Locale, page: PageId): PageMetadata {
  return metadataFor(locale, PAGE_PATHS[page], pageMeta[locale][page]);
}

/** The page inside a stop's building (spec §3.6): named after the stop, described by its summary. */
export function insideMetadata(stop: Stop, locale: Locale): PageMetadata {
  const view = stopView(stop, locale);
  return metadataFor(locale, stopPath(stop.id), { title: `${view.name} — ${profile.name}`, description: view.summary });
}
