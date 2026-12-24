import type { ReactNode } from "react";
import type { Locale } from "@/content/locales";
import { ui } from "@/content/ui";
import type { StopView } from "@/domain/stop-view";
import { ContactActions, type Contact } from "../ContactActions";
import { GoInsideLink } from "./GoInsideLink";
import { StopSummary } from "./StopText";

type Props = {
  views: readonly StopView[];
  locale: Locale;
  /** Decorative art drawn above each stop's text, making the list the vertical path (spec §3.5). */
  art?: (index: number) => ReactNode;
  /** The ways to reach him, at the Next stop, where the list is seen. */
  contact?: Contact;
  className?: string;
};

/**
 * Every stop as real HTML (spec §3.2, HTML parity), with the same text as its dialog.
 * Visually hidden beside the desktop walk. With art, it's the fallback layout itself: the vertical
 * path, one screen-height section per stop with the world drawn above its text.
 * The hidden copy has no padding, which would let the page scroll on past the walk's end.
 * Nothing in it takes focus, so it's never an invisible tab stop: there the walk's
 * card has the links.
 */
export function StopList({ views, locale, art, contact, className = "" }: Props) {
  return (
    <section aria-labelledby="stops-title" className={`flex flex-col gap-8 bg-ink text-paper ${art ? "pt-12" : ""} ${className}`}>
      <h2 id="stops-title" className="px-5 font-pixel text-2xl sm:px-16">
        {ui[locale].stops.title}
      </h2>
      <ol aria-labelledby="stops-title" className="flex flex-col">
        {views.map((view, index) => (
          // As the path, each stop is where a stop page's link back lands (`/#etec`, spec §3.6).
          <li key={view.id} id={art ? view.id : undefined} className={art ? "flex min-h-svh flex-col pb-16" : undefined}>
            {art && <ArtLink href={view.inside}>{art(index)}</ArtLink>}
            <article aria-labelledby={`list-${view.id}`} className="flex max-w-2xl flex-col gap-2 px-5 pt-6 sm:px-16">
              <StopSummary view={view} locale={locale} headingId={`list-${view.id}`} heading="h3" />
              {/* Only where the list is seen: hidden beside the walk, it takes no focus. */}
              {art && view.inside && <GoInsideLink href={view.inside} label={ui[locale].dialog.goInside} />}
              {contact && view.kind === "next" && <ContactActions contact={contact} locale={locale} />}
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** The stop's world, which also goes inside: a finger goes for the building. The link in the text says so to everyone else. */
function ArtLink({ href, children }: { href?: string; children: ReactNode }) {
  const className = "relative block h-[38svh] shrink-0";
  return href ? (
    <a href={href} aria-hidden="true" tabIndex={-1} className={className}>
      {children}
    </a>
  ) : (
    <div className={className}>{children}</div>
  );
}
