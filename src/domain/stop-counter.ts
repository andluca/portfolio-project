import type { Locale } from "@/content/locales";
import { ui } from "@/content/ui";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The HUD's counter, e.g. "STOP 05 / 11", from the locale's template. Its own module, so the HUD
 * in the browser doesn't pull in the stops' content.
 */
export function stopCounter(n: number, total: number, locale: Locale): string {
  return ui[locale].hud.stopCounter.replace("{n}", pad(n)).replace("{total}", pad(total));
}
