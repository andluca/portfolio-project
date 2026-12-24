import type { Locale } from "@/content/locales";
import { PAGE_PATHS } from "@/content/pages";
import { profile } from "@/content/profile";
import { ui } from "@/content/ui";
import { contactFor } from "../ContactActions";
import { SiteHeader } from "../SiteHeader";
import { Banner } from "./Banner";
import { Walk } from "./Walk";
import { walkStopsFor } from "./walk-buildings";

/** `/` and `/pt`: the banner and the horizon walk. The page ends at the last stop, where the ways to reach him are. */
export function HomePage({ locale }: { locale: Locale }) {
  const { hud } = ui[locale];
  const stops = walkStopsFor(locale);
  return (
    <>
      <SiteHeader locale={locale} path={PAGE_PATHS.home} contactHref={`#${stops.at(-1)?.id}`} />
      <main>
        <Walk
          stops={stops}
          labels={{ nav: hud.dots, region: hud.region }}
          banner={<Banner locale={locale} />}
          contact={contactFor(profile, locale)}
          locale={locale}
        />
      </main>
    </>
  );
}
