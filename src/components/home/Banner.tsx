import type { Locale } from "@/content/locales";
import { PAGE_PATHS } from "@/content/pages";
import { profile } from "@/content/profile";
import { ui } from "@/content/ui";
import { localePath } from "@/domain/locale";
import { Wordmark } from "./Wordmark";

/**
 * The first screen's HTML (spec §3.1): the name, role, both buttons and the scroll hint. `Walk`
 * draws the world behind it. Placeholder styling until the design pass.
 * `svh`, not `dvh`: a height that follows the mobile address bar would change the pixel scale
 * mid-scroll. The top padding clears the fixed header even when the PT hint wraps it.
 */
export function Banner({ locale }: { locale: Locale }) {
  const t = ui[locale].banner;
  return (
    <section aria-labelledby="banner-name" className="relative h-svh overflow-hidden text-paper">
      <div className="relative flex flex-col items-start gap-6 px-5 pt-36 sm:px-16 sm:pt-32">
        <h1 id="banner-name">
          <span className="sr-only">{profile.name}</span>
          <Wordmark name={profile.name} />
        </h1>
        <p className="text-base sm:text-lg">{profile.role[locale]}</p>
        <div className="flex flex-wrap gap-4 font-pixel text-sm">
          <a href="#horizon" className="bg-amber px-5 py-3 text-ink">
            <span aria-hidden="true">▶ </span>
            {t.walk}
          </a>
          <a href={localePath(locale, PAGE_PATHS.quick)} className="bg-ink px-5 py-3 text-paper">
            <span aria-hidden="true">≡ </span>
            {t.quickView}
          </a>
        </div>
      </div>
      <p className="absolute inset-x-0 bottom-6 text-center font-pixel text-xs">
        {t.scrollHint} <span aria-hidden="true">↓</span>
      </p>
    </section>
  );
}
