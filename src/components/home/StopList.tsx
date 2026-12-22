import type { Locale } from "@/content/locales";
import { ui } from "@/content/ui";
import type { StopView } from "@/domain/stop-view";
import { StopDetails, StopSummary } from "./StopText";

type Props = { views: readonly StopView[]; locale: Locale; className?: string };

/**
 * Every stop as real HTML (spec §3.2, HTML parity), with the same text as its dialog, expanded.
 * Visually hidden beside the desktop walk; the layout itself on small screens and without JS.
 * Nothing in it takes focus, so the hidden copy is never an invisible tab stop: at Next it says
 * the invitation in words, and the contact footer right after it carries the actions.
 */
export function StopList({ views, locale, className = "" }: Props) {
  return (
    <section aria-labelledby="stops-title" className={`flex flex-col gap-8 bg-ink px-5 py-12 text-paper sm:px-16 ${className}`}>
      <h2 id="stops-title" className="font-pixel text-2xl">
        {ui[locale].stops.title}
      </h2>
      <ol aria-labelledby="stops-title" className="flex flex-col gap-10">
        {views.map((view) => (
          <li key={view.id}>
            <article aria-labelledby={`list-${view.id}`} className="flex max-w-2xl flex-col gap-2">
              <StopSummary view={view} locale={locale} headingId={`list-${view.id}`} heading="h3" />
              <StopDetails view={view} locale={locale} />
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}
