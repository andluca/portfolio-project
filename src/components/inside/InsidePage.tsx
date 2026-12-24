import type { Locale } from "@/content/locales";
import type { InsideView } from "@/domain/inside";
import type { Interior } from "@/scene/interior";
import { NeighborhoodPage } from "./NeighborhoodPage";
import { StopPage } from "./StopPage";

/** What's inside a stop: its building's room, or, for the projects, their neighborhood (spec §3.8). */
export function InsidePage({ view, interior, locale }: { view: InsideView; interior?: Interior; locale: Locale }) {
  return interior ? <StopPage view={view} interior={interior} locale={locale} /> : <NeighborhoodPage view={view} locale={locale} />;
}
