import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { profile as contentProfile } from "@/content/profile";
import type { Profile } from "@/content/schema";
import { ui } from "@/content/ui";
import { ContactFooter } from "./ContactFooter";

// Issue 005, step 5. The header's Contact links to this footer (spec §3.5), so it must exist
// from the banner on and work without JS: the email as text, LinkedIn and the resume.

/** The real profile with real-looking links, since the content still has placeholders (OQ10). */
const profile: Profile = {
  ...contentProfile,
  email: "someone@example.com",
  links: { linkedin: { href: "https://linkedin.example/someone" }, github: { href: "https://github.example/someone" } },
  resume: { en: { href: "/resume/en.pdf" }, pt: { href: "/resume/pt.pdf" } },
};

describe("ContactFooter", () => {
  it("is the #contact target the header links to", () => {
    const { container } = render(<ContactFooter profile={profile} locale="en" />);

    expect(container.querySelector("footer#contact")).not.toBeNull();
    expect(screen.getByRole("heading", { name: ui.en.footer.contact })).toBeInTheDocument();
  });

  it("shows the email as plain text", () => {
    render(<ContactFooter profile={profile} locale="en" />);

    expect(screen.getByText("someone@example.com")).toBeInTheDocument();
  });

  it.each(["en", "pt"] as const)("links LinkedIn and the %s resume", (locale) => {
    render(<ContactFooter profile={profile} locale={locale} />);

    expect(screen.getByRole("link", { name: ui[locale].next.linkedin })).toHaveAttribute("href", profile.links.linkedin.href);
    expect(screen.getByRole("link", { name: new RegExp(ui[locale].next.resume) })).toHaveAttribute("href", profile.resume[locale].href);
  });
});
