import type { Locale } from "@/content/locales";
import type { Profile } from "@/content/schema";
import { ui } from "@/content/ui";
import { ContactActions, contactFor } from "./ContactActions";

/**
 * The footer of a building's page and its header's `#contact` target (spec §3.5): the email as text with a copy
 * button, LinkedIn and the resume. Plain HTML, so it works without JS.
 */
export function ContactFooter({ profile, locale }: { profile: Profile; locale: Locale }) {
  const t = ui[locale];
  return (
    <footer id="contact" aria-labelledby="contact-title" className="flex flex-col gap-4 bg-ink px-5 py-12 text-paper sm:px-16">
      <h2 id="contact-title" className="font-pixel text-2xl">
        {t.footer.contact}
      </h2>
      <ContactActions contact={contactFor(profile, locale)} locale={locale} />
    </footer>
  );
}
