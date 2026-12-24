import type { Locale } from "@/content/locales";
import type { Stop } from "@/content/schema";
import { formatWhen, stopName } from "@/domain/stops";

export function Timeline({ stops, locale, label }: { stops: Stop[]; locale: Locale; label: string }) {
  return (
    <section>
      <h2 id="timeline-heading" className="mb-3 font-pixel text-lg text-white">
        {label}
      </h2>
      <ol aria-labelledby="timeline-heading" className="flex flex-col divide-y divide-paper/15">
        {stops.map((stop) => (
          <li key={stop.id} className="grid grid-cols-[1fr_auto] gap-x-4 py-3">
            <span className="font-bold text-white">{stopName(stop, locale)}</span>
            <span className="row-span-2 text-right text-sm text-lime-light">{formatWhen(stop, locale)}</span>
            <span className="text-sm">{stop.role[locale]}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
