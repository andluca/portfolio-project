"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { Locale } from "@/content/locales";
import { PAGE_PATHS, type PageId } from "@/content/pages";
import { ui } from "@/content/ui";
import { htmlLang, localePath } from "@/domain/locale";
import { prefersPortuguese } from "@/domain/pt-hint";
import { isPtHintDone, markPtHintDone } from "./pt-hint-memory";

const subscribeNever = () => () => {};
/** False on the server and during hydration, true after: the hint never causes a mismatch. */
const useIsClient = () => useSyncExternalStore(subscribeNever, () => true, () => false);

/** Decided once per page load, so marking the hint as shown doesn't hide it mid-visit. */
const isInvitedNow = () => typeof window !== "undefined" && prefersPortuguese(navigator.languages) && !isPtHintDone();

/**
 * "Ver em português?" on EN pages, shown once to a browser that prefers Portuguese (spec §2.2).
 * Showing it marks it done, so it doesn't come back on the next page or visit. Nothing renders
 * without JS.
 */
export function PtHint({ locale, page }: { locale: Locale; page: PageId }) {
  const isClient = useIsClient();
  const [isInvited] = useState(isInvitedNow);
  const [isDismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (isInvited) markPtHintDone();
  }, [isInvited]);

  if (locale !== "en" || !isClient || !isInvited || isDismissed) return null;

  const t = ui.en.ptHint;
  return (
    <span className="inline-flex items-center gap-3 border border-current px-2 py-1">
      <a href={localePath("pt", PAGE_PATHS[page])} lang={htmlLang("pt")} hrefLang={htmlLang("pt")}>
        {t.prompt}
      </a>
      <button type="button" onClick={() => setDismissed(true)} className="underline underline-offset-4">
        {t.dismiss}
      </button>
    </span>
  );
}
