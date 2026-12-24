import type { Locale } from "@/content/locales";
import { PAGE_PATHS } from "@/content/pages";
import { profile } from "@/content/profile";
import { ui } from "@/content/ui";
import { localePath } from "@/domain/locale";
import { Wordmark } from "./Wordmark";

/**
 * The first screen's HTML (spec §3.1): the name, role, both buttons and the scroll hint. `Walk`
 * draws the world behind it. Dark text on the day sky (design pass, issue 010).
 * `svh`, not `dvh`: a height that follows the mobile address bar would change the pixel scale
 * mid-scroll. The top padding clears the fixed header even when the PT hint wraps it.
 */
export function Banner({ locale }: { locale: Locale }) {
  const t = ui[locale].banner;
  return (
    <section aria-labelledby="banner-name" className="relative h-svh overflow-hidden text-ink">
      <div className="relative flex flex-col items-start gap-6 px-5 pt-28 sm:px-16 sm:pt-32">
        <h1 id="banner-name">
          <span className="sr-only">{profile.name}</span>
          <Wordmark name={profile.name} />
        </h1>
        <p className="text-base sm:text-lg">{profile.role[locale]}</p>
        <div className="flex flex-wrap gap-4 font-pixel text-sm">
          <a href="#horizon" className="bg-red-orange px-5 py-3 text-ink shadow-[0_4px_0_var(--color-red-orange-deep)]">
            <span aria-hidden="true">▶ </span>
            {t.walk}
          </a>
          <a href={localePath(locale, PAGE_PATHS.quick)} className="bg-ink px-5 py-3 text-lime">
            <span aria-hidden="true">≡ </span>
            {t.quickView}
          </a>
        </div>
      </div>
      {/* Over the red soil, where light text reads and ink doesn't. */}
      <p className="absolute inset-x-0 bottom-6 text-center font-pixel text-xs text-paper">
        {t.scrollHint} <span aria-hidden="true">↓</span>
      </p>
    </section>
  );
}
