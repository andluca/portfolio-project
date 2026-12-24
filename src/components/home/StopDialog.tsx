"use client";

import type { Locale } from "@/content/locales";
import { ui } from "@/content/ui";
import type { StopView } from "@/domain/stop-view";
import { ContactActions, type Contact } from "../ContactActions";
import { GoInsideLink } from "./GoInsideLink";
import { StopSummary } from "./StopText";
import { useGoInsideKeys } from "./useGoInsideKeys";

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
 * The current stop's dialog (spec §3.2). It reads in about three seconds: name, dates, role,
 * summary and the numbers, and the way inside, where its long read is (spec §3.6): the link, ↑, E
 * or Enter. At the Next stop it's the invitation to get in touch (spec §3.3). Compact and at the
 * top of the screen, beside the header, so it stays above the building (André, 2026-12-23), and
 * tighter on a short window (André's, zoomed to 150%), where it would reach the tallest ones.
 * It never runs past the screen: capped above the counter, it scrolls inside.
 */
export function StopDialog({ view, locale, contact, isPinned, onGoInside }: Props) {
  useGoInsideKeys(view.inside, isPinned, onGoInside);
  const headingId = `stop-${view.id}`;
  return (
    <section aria-labelledby={headingId} className="absolute left-5 top-4 flex max-h-[calc(100svh-7rem)] max-w-lg flex-col gap-2 overflow-y-auto bg-ink/95 p-5 text-sm text-paper sm:left-16 [@media(max-height:36rem)]:top-2 [@media(max-height:36rem)]:p-3">
      <StopSummary view={view} locale={locale} headingId={headingId} heading="h2" isCompact />
      {view.kind === "next" && <ContactActions contact={contact} locale={locale} />}
      {view.inside && <GoInsideLink href={view.inside} label={ui[locale].dialog.goInside} onGo={onGoInside} />}
    </section>
  );
}
