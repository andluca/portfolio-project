import type { Locale } from "@/content/locales";
import { PAGE_PATHS } from "@/content/pages";
import { profile } from "@/content/profile";
import { ui } from "@/content/ui";
import { contactFor } from "../ContactActions";
import { ContactFooter } from "../ContactFooter";
import { SiteHeader } from "../SiteHeader";
import { Banner } from "./Banner";
import { Walk } from "./Walk";
import { walkStopsFor } from "./walk-buildings";

/** `/` and `/pt`: the banner and the horizon walk, then the contact footer. */
export function HomePage({ locale }: { locale: Locale }) {
  const { hud } = ui[locale];
  return (
    <>
      <SiteHeader locale={locale} path={PAGE_PATHS.home} />
      <main>
        <Walk
          stops={walkStopsFor(locale)}
          labels={{ nav: hud.dots, region: hud.region }}
          banner={<Banner locale={locale} />}
          contact={contactFor(profile, locale)}
          locale={locale}
        />
      </main>
      <ContactFooter profile={profile} locale={locale} />
    </>
  );
}
