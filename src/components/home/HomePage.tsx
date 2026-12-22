import type { Locale } from "@/content/locales";
import { profile } from "@/content/profile";
import { ContactFooter } from "../ContactFooter";
import { SiteHeader } from "../SiteHeader";
import { Banner } from "./Banner";
import { Horizon } from "./Horizon";

/** `/` and `/pt`: the banner, the horizon walk below it, and the contact footer. */
export function HomePage({ locale }: { locale: Locale }) {
  return (
    <>
      <SiteHeader locale={locale} page="home" />
      <main>
        <Banner locale={locale} />
        <Horizon />
      </main>
      <ContactFooter profile={profile} locale={locale} />
    </>
  );
}
