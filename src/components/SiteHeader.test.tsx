import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ui } from "@/content/ui";
import { SiteHeader } from "./SiteHeader";

// Issue 005, step 6. Spec §3.1: the language toggle, Quick view and Contact stay visible in a header.

afterEach(() => vi.restoreAllMocks());

describe("SiteHeader", () => {
  it.each([
    { locale: "en", quick: "/quick" },
    { locale: "pt", quick: "/pt/quick" },
  ] as const)("links the $locale quick view, contact and the other locale", ({ locale, quick }) => {
    render(<SiteHeader locale={locale} path="/" contactHref="#next" />);
    const t = ui[locale];

    expect(screen.getByRole("link", { name: t.header.quickView })).toHaveAttribute("href", quick);
    expect(screen.getByRole("link", { name: t.header.contact })).toHaveAttribute("href", "#next");
    expect(screen.getByRole("link", { name: locale === "en" ? t.localeSwitch.pt : t.localeSwitch.en })).toBeInTheDocument();
  });

  it("offers the PT hint on English pages only", () => {
    vi.spyOn(navigator, "languages", "get").mockReturnValue(["pt-BR"]);
    const { unmount } = render(<SiteHeader locale="en" path="/" contactHref="#next" />);
    expect(screen.getByRole("link", { name: ui.en.ptHint.prompt })).toBeInTheDocument();
    unmount();

    render(<SiteHeader locale="pt" path="/" contactHref="#next" />);
    expect(screen.queryByRole("link", { name: ui.en.ptHint.prompt })).toBeNull();
  });
});
