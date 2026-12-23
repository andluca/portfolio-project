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
 * and tags; Esc, ↓, "less" or walking on collapse it. At the Next stop it's the invitation to get
 * in touch (spec §3.3).
 */
export function StopDialog({ view, locale, contact, isPinned, onGoInside }: Props) {
  const { canExpand, isExpanded, toggle, dialogRef, toggleRef, detailsRef } = useExpandable(view, isPinned);
  const t = ui[locale].dialog;
  const headingId = `stop-${view.id}`;
  const detailsId = `stop-${view.id}-details`;
  return (
    <section ref={dialogRef} aria-labelledby={headingId} className="absolute left-5 top-20 flex max-w-md flex-col gap-3 bg-ink/95 p-6 text-paper sm:left-16">
      <StopSummary view={view} locale={locale} headingId={headingId} heading="h2" />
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
        <ContactActions contact={contact} locale={locale} />
      )}
      {view.inside && <GoInsideLink href={view.inside} label={t.goInside} onGo={onGoInside} />}
      {isExpanded && (
        <div id={detailsId} ref={detailsRef} tabIndex={-1} className="flex flex-col gap-3 outline-none">
          <StopDetails view={view} locale={locale} />
        </div>
      )}
    </section>
  );
}
