import type { Locale } from "@/content/locales";
import type { Profile } from "@/content/schema";
import { ui } from "@/content/ui";
import { ActionLink } from "./ActionLink";
import { EmailCopy } from "./EmailCopy";
import { ResumeLink } from "./ResumeLink";

/** Where to reach André: plain data, so client components (the Next dialog) can take it as a prop. */
export type Contact = Pick<Profile, "name" | "email" | "links"> & { resume: Profile["resume"]["en"] };

export function contactFor(profile: Profile, locale: Locale): Contact {
  return { name: profile.name, email: profile.email, links: profile.links, resume: profile.resume[locale] };
}

/** The resume, LinkedIn, GitHub and the email with a copy button (spec §3.3, §3.5): the Next stop, the quick view and the foot of a building's page. */
export function ContactActions({ contact, locale }: { contact: Contact; locale: Locale }) {
  const t = ui[locale].next;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-3">
        <ResumeLink resume={contact.resume} name={contact.name} label={t.resume} isLead />
        <ActionLink href={contact.links.linkedin.href}>{t.linkedin}</ActionLink>
        <ActionLink href={contact.links.github.href}>{t.github}</ActionLink>
      </div>
      <EmailCopy email={contact.email} labels={t} />
    </div>
  );
}
