import type { Locale } from "@/content/locales";
import { monthIndex, type Stop } from "@/content/schema";
import { stopEntries } from "@/content/stops";
import { ui } from "@/content/ui";

/** Stops in career order. The order always comes from the dates, never by hand. */
export function chronological(stops: readonly Stop[]): Stop[] {
  return [...stops].sort((a, b) => monthIndex(a.start, "start") - monthIndex(b.start, "start"));
}

/** Every stop in walk order. Components read this, never the raw content entries. */
export const walkStops = chronological(stopEntries);

function formatDate(date: string, locale: Locale): string {
  const [year, month] = date.split("-");
  return month ? `${ui[locale].dates.months[Number(month) - 1]} ${year}` : year;
}

/** The stop's date range as shown in the dialog and lists. */
export function formatWhen(stop: Stop, locale: Locale): string {
  const { dates } = ui[locale];
  if (stop.isDatePlaceholder) return dates.placeholder;
  const start = formatDate(stop.start, locale);
  if (!stop.end) return stop.kind === "next" ? `${start} →` : start;
  const end = stop.end === "now" ? dates.now : formatDate(stop.end, locale);
  return `${start} – ${end}`;
}
