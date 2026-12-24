import type { MetadataRoute } from "next";
import { sitePages } from "@/domain/site-pages";
import { walkStops } from "@/domain/stops";
import { SITE_URL } from "./site";

const absolute = (path: string) => new URL(path, SITE_URL).href;

export default function sitemap(): MetadataRoute.Sitemap {
  return sitePages(walkStops).map(({ path, languages }) => ({
    url: absolute(path),
    alternates: { languages: Object.fromEntries(Object.entries(languages).map(([lang, to]) => [lang, absolute(to)])) },
  }));
}
