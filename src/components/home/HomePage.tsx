import type { Locale } from "@/content/locales";
import { profile } from "@/content/profile";
import { ContactFooter } from "../ContactFooter";
import { SiteHeader } from "../SiteHeader";
import { Banner } from "./Banner";

/** `/` and `/pt`: the banner, the horizon walk below it, and the contact footer. */
export function HomePage({ locale }: { locale: Locale }) {
  return (
    <>
      <SiteHeader locale={locale} page="home" />
      <main>
        <Banner locale={locale} />
        {/* The walk's section. Issue 006 draws the horizon world into it. */}
        <section id="horizon" className="min-h-dvh bg-ink" />
      </main>
      <ContactFooter profile={profile} locale={locale} />
    </>
  );
}
