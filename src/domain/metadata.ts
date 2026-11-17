import type { Locale } from "@/content/locales";
import { pageMeta } from "@/content/meta";
import { PAGE_PATHS, type PageId } from "@/content/pages";
import { alternates, localePath } from "./locale";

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
