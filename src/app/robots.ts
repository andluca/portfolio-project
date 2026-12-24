import type { MetadataRoute } from "next";
import { SITE_URL } from "./site";

/** Everything may be read. The engine's test page keeps itself out of search with its own noindex. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: new URL("/sitemap.xml", SITE_URL).href };
}
