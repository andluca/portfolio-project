import type { Locale } from "@/content/locales";
import { insideStops, insideView } from "@/domain/inside";
import { insideMetadata } from "@/domain/metadata";
import { walkStops } from "@/domain/stops";
import { STOP_INTERIORS } from "@/scene/stops";

/** Every stop with a page inside its building (spec §3.6): the routes' static params. */
export const insideParams = () => insideStops(walkStops).map(({ id }) => ({ id }));

const stopWithPage = (id: string) => insideStops(walkStops).find((stop) => stop.id === id);

/** A stop page's text and room, or undefined for an id without one. Server only: it reads the content. */
export function insidePage(id: string, locale: Locale) {
  const stop = stopWithPage(id);
  const interior = STOP_INTERIORS[id];
  if (!stop || !interior) return undefined;
  return { view: insideView(stop, walkStops, locale), interior };
}

export function insidePageMetadata(id: string, locale: Locale) {
  const stop = stopWithPage(id);
  return stop ? insideMetadata(stop, locale) : {};
}
