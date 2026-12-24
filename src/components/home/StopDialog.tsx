"use client";

import type { Locale } from "@/content/locales";
import { ui } from "@/content/ui";
import type { StopView } from "@/domain/stop-view";
import { ContactActions, type Contact } from "../ContactActions";
import { GoInsideLink } from "./GoInsideLink";
import { StopDetails, StopSummary } from "./StopText";
import { useExpandable } from "./useExpandable";

type Props = {
  view: StopView;
  locale: Locale;
  contact: Contact;
  /** Whether the walk is on screen; the dialog's keys act only then. */
  isPinned: () => boolean;
  /** Going inside the stop's building through the walk's transition (spec §3.6). */
  onGoInside?: (href: string) => void;
};

/**
 * The current stop's dialog (spec §3.2). Short by default, so it reads in about three seconds:
 * name, dates, role, summary and the numbers. "More", Enter, ↑ or E expand it with the details
 * and tags; Esc, ↓, "less" or walking on collapse it. A stop with a page offers the way in
 * instead, and the same keys go in (spec §3.6). At the Next stop it's the invitation to get in
 * touch (spec §3.3). Compact and at the top of the screen, beside the header, so it stays
 * above the building (André, 2026-12-23). It never runs past the screen: capped above the counter, it scrolls inside.
 * Tighter on a short window (André's, zoomed to 150%), where it would reach the tallest buildings.
 */
export function StopDialog({ view, locale, contact, isPinned, onGoInside }: Props) {
  const { canExpand, isExpanded, toggle, dialogRef, toggleRef, detailsRef } = useExpandable(view, isPinned, onGoInside);
  const t = ui[locale].dialog;
  const headingId = `stop-${view.id}`;
  const detailsId = `stop-${view.id}-details`;
  return (
    <section ref={dialogRef} aria-labelledby={headingId} className="absolute left-5 top-4 flex max-h-[calc(100svh-7rem)] max-w-lg flex-col gap-2 overflow-y-auto bg-ink/95 p-5 text-sm text-paper sm:left-16 [@media(max-height:36rem)]:top-2 [@media(max-height:36rem)]:p-3">
      <StopSummary view={view} locale={locale} headingId={headingId} heading="h2" isCompact />
      {canExpand ? (
        <button
          ref={toggleRef}
          type="button"
          aria-expanded={isExpanded}
          aria-controls={detailsId}
          onClick={toggle}
          className="self-start font-pixel text-xs underline underline-offset-4"
        >
          <span aria-hidden="true">{isExpanded ? "▲ " : "▼ "}</span>
          {isExpanded ? t.less : t.more}
        </button>
      ) : (
        view.kind === "next" && <ContactActions contact={contact} locale={locale} />
      )}
      {/* A stop with a page has its long read inside: the way in takes the place of "more". */}
      {view.inside && <GoInsideLink href={view.inside} label={t.goInside} onGo={onGoInside} />}
      {isExpanded && (
        <div id={detailsId} ref={detailsRef} tabIndex={-1} className="flex flex-col gap-3 outline-none">
          <StopDetails view={view} locale={locale} />
        </div>
      )}
    </section>
  );
}
