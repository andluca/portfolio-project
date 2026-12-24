import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ui } from "@/content/ui";
import { insidePage, insideParams } from "./inside-pages";
import { StopPage } from "./StopPage";

// Issue 010, per stop (spec §3.6): the page inside ETEC, in the banner's palette.

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), prefetch: vi.fn() }) }));

describe("StopPage", () => {
  it.each(["en", "pt"] as const)("shows where the stop is, its name, role, dates, highlights and story in %s", (locale) => {
    const { view, interior } = insidePage("etec", locale)!;
    render(<StopPage view={view} interior={interior} locale={locale} />);
    const article = screen.getByRole("article", { name: "ETEC" });

    expect(within(article).getByText(`${view.counter} · ${view.place}`)).toBeInTheDocument();
    expect(within(article).getByText(view.role)).toBeInTheDocument();
    expect(within(article).getByText(view.when)).toBeInTheDocument();
    expect(within(within(article).getByRole("list", { name: ui[locale].inside.highlights })).getAllByRole("listitem")).toHaveLength(view.highlights.length);
    for (const paragraph of view.story) expect(within(article).getByText(paragraph)).toBeInTheDocument();
  });

  it("links to the stop's own site when it has one", () => {
    const { view, interior } = insidePage("etec", "pt")!;
    const { rerender } = render(<StopPage view={{ ...view, site: { href: "https://shop.com", name: "shop.com" } }} interior={interior} locale="pt" />);
    expect(screen.getByRole("link", { name: ui.pt.inside.visit.replace("{site}", "shop.com") })).toHaveAttribute("href", "https://shop.com");

    rerender(<StopPage view={view} interior={interior} locale="pt" />);
    expect(screen.queryByRole("link", { name: /shop\.com/ })).toBeNull();
  });

  it("leads back to the walk at the same stop", () => {
    const { view, interior } = insidePage("etec", "pt")!;
    render(<StopPage view={view} interior={interior} locale="pt" />);

    expect(screen.getByRole("link", { name: ui.pt.inside.back })).toHaveAttribute("href", "/pt#etec");
  });

  it("has a room for every stop with a page, and no page for an unknown id", () => {
    for (const { id } of insideParams()) expect(insidePage(id, "en")).toBeDefined();
    expect(insidePage("nowhere", "en")).toBeUndefined();
  });
});
