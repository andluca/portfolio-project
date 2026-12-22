import type { Locale } from "@/content/locales";
import type { Profile } from "@/content/schema";
import { ui } from "@/content/ui";
import { ActionLink } from "./ActionLink";
import { EmailCopy } from "./EmailCopy";

/** Where to reach André: plain data, so client components (the Next dialog) can take it as a prop. */
export type Contact = Pick<Profile, "email" | "links"> & { resume: Profile["resume"]["en"] };

export function contactFor(profile: Profile, locale: Locale): Contact {
  return { email: profile.email, links: profile.links, resume: profile.resume[locale] };
}

/** The email with a copy button, LinkedIn and the resume (spec §3.3, §3.5): the footer and the Next stop. */
export function ContactActions({ contact, locale }: { contact: Contact; locale: Locale }) {
  const t = ui[locale].next;
  return (
    <div className="flex flex-col gap-4">
      <EmailCopy email={contact.email} labels={t} />
      <div className="flex flex-wrap gap-3">
        <ActionLink {...contact.links.linkedin}>{t.linkedin}</ActionLink>
        <ActionLink {...contact.resume}>
          <span aria-hidden="true">↓ </span>
          {t.resume}
        </ActionLink>
      </div>
    </div>
  );
}
