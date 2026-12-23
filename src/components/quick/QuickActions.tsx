import type { Locale } from "@/content/locales";
import type { Profile } from "@/content/schema";
import { ui } from "@/content/ui";
import { ActionLink } from "../ActionLink";
import { EmailCopy } from "../EmailCopy";

export function QuickActions({ profile, locale }: { profile: Profile; locale: Locale }) {
  const t = ui[locale].quick;
  const resume = profile.resume[locale];
  return (
    <nav aria-label={t.actions} className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-3">
        <ActionLink {...resume}>
          <span aria-hidden="true">↓ </span>
          {t.resume}
        </ActionLink>
        <ActionLink {...profile.links.linkedin}>{t.linkedin}</ActionLink>
        <ActionLink {...profile.links.github}>{t.github}</ActionLink>
      </div>
      <p className="flex flex-wrap items-center gap-3">
        <span className="font-pixel text-sm text-lime">{t.email}</span>
        <EmailCopy email={profile.email} labels={ui[locale].next} />
      </p>
    </nav>
  );
}
