import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { profile } from "@/content/profile";
import { ui } from "@/content/ui";
import { Banner } from "./Banner";

// Issue 005, step 7. Spec §3.1: name, role, the two buttons and a scroll hint, as HTML over the scene.

describe("Banner", () => {
  // The wordmark follows devicePixelRatio, which it watches through matchMedia; jsdom has none.
  beforeEach(() => vi.stubGlobal("matchMedia", () => ({ addEventListener() {}, removeEventListener() {} })));
  afterEach(() => vi.unstubAllGlobals());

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

  it("draws the name as a pixel wordmark and keeps it as the heading's text", () => {
    render(<Banner locale="en" />);
    const heading = screen.getByRole("heading", { level: 1 });
    const art = heading.querySelector("svg");

    expect(heading).toHaveAccessibleName(profile.name);
    expect(art).toHaveAttribute("aria-hidden", "true");
    expect(art?.querySelectorAll("path").length).toBeGreaterThan(0);
  });
});
