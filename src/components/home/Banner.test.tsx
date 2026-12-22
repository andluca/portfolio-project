import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { profile } from "@/content/profile";
import { ui } from "@/content/ui";
import { Banner } from "./Banner";

// Issue 005, step 7. Spec §3.1: name, role, the two buttons and a scroll hint, as HTML over the scene.

describe("Banner", () => {
  it.each([
    { locale: "en", quick: "/quick" },
    { locale: "pt", quick: "/pt/quick" },
  ] as const)("shows the $locale name, role, both buttons and the scroll hint", ({ locale, quick }) => {
    render(<Banner locale={locale} />);
    const t = ui[locale].banner;

    expect(screen.getByRole("heading", { level: 1, name: profile.name })).toBeInTheDocument();
    expect(screen.getByText(profile.role[locale])).toBeInTheDocument();
    expect(screen.getByRole("link", { name: t.walk })).toHaveAttribute("href", "#horizon");
    expect(screen.getByRole("link", { name: t.quickView })).toHaveAttribute("href", quick);
    expect(screen.getByText(t.scrollHint)).toBeInTheDocument();
  });
});
