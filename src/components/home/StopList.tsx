import type { ReactNode } from "react";
import type { Locale } from "@/content/locales";
import { ui } from "@/content/ui";
import type { StopView } from "@/domain/stop-view";
import { GoInsideLink } from "./GoInsideLink";
import { StopDetails, StopSummary } from "./StopText";

type Props = {
  views: readonly StopView[];
  locale: Locale;
  /** Decorative art drawn above each stop's text, making the list the vertical path (spec §3.5). */
  art?: (index: number) => ReactNode;
  className?: string;
};

/**
 * Every stop as real HTML (spec §3.2, HTML parity), with the same text as its dialog, expanded.
 * Visually hidden beside the desktop walk. With art, it's the fallback layout itself: the vertical
 * path, one screen-height section per stop with the world drawn above its text.
 * Nothing in it takes focus, so the hidden copy is never an invisible tab stop: at Next it says
 * the invitation in words, and the contact footer right after it carries the actions.
 */
export function StopList({ views, locale, art, className = "" }: Props) {
  return (
    <section aria-labelledby="stops-title" className={`flex flex-col gap-8 bg-ink py-12 text-paper ${className}`}>
      <h2 id="stops-title" className="px-5 font-pixel text-2xl sm:px-16">
        {ui[locale].stops.title}
      </h2>
      <ol aria-labelledby="stops-title" className="flex flex-col gap-10">
        {views.map((view, index) => (
          // As the path, each stop is where a stop page's link back lands (`/#etec`, spec §3.6).
          <li key={view.id} id={art ? view.id : undefined} className={art ? "flex min-h-svh flex-col" : undefined}>
            {art && <div className="h-[50svh] shrink-0">{art(index)}</div>}
            <article aria-labelledby={`list-${view.id}`} className="flex max-w-2xl flex-col gap-2 px-5 pt-6 sm:px-16">
              <StopSummary view={view} locale={locale} headingId={`list-${view.id}`} heading="h3" />
              {/* As in its dialog: a stop with a page keeps its long read inside its building. */}
              {!view.inside && <StopDetails view={view} locale={locale} />}
              {/* Only where the list is seen: hidden beside the walk, it takes no focus. */}
              {art && view.inside && <GoInsideLink href={view.inside} label={ui[locale].dialog.goInside} />}
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}
