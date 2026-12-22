import type { Locale } from "@/content/locales";
import type { Profile } from "@/content/schema";
import { ui } from "@/content/ui";
import { ActionLink } from "./ActionLink";
import { EmailCopy } from "./EmailCopy";

/**
 * The page footer and the header's `#contact` target (spec §3.5): the email as text with a copy
 * button, LinkedIn and the resume. Plain HTML, so it works without JS.
 */
export function ContactFooter({ profile, locale }: { profile: Profile; locale: Locale }) {
  const t = ui[locale];
  return (
    <footer id="contact" aria-labelledby="contact-title" className="flex flex-col gap-4 bg-ink px-5 py-12 text-paper sm:px-16">
      <h2 id="contact-title" className="font-pixel text-2xl">
        {t.footer.contact}
      </h2>
      <EmailCopy email={profile.email} labels={t.next} />
      <div className="flex flex-wrap gap-3">
        <ActionLink {...profile.links.linkedin}>{t.next.linkedin}</ActionLink>
        <ActionLink {...profile.resume[locale]}>
          <span aria-hidden="true">↓ </span>
          {t.next.resume}
        </ActionLink>
      </div>
    </footer>
  );
}
