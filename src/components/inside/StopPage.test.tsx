import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { projects } from "@/content/projects";
import { ui } from "@/content/ui";
import { InsidePage } from "./InsidePage";
import { insidePage, insideParams } from "./inside-pages";
import { StopPage } from "./StopPage";

// Issue 010, per stop (spec §3.6): the page inside ETEC, in the banner's palette.

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), prefetch: vi.fn() }) }));

describe("StopPage", () => {
  it.each(["en", "pt"] as const)("shows where the stop is, its name, role, dates, highlights and story in %s", (locale) => {
    const { view, interior } = insidePage("etec", locale)!;
    render(<StopPage view={view} interior={interior!} locale={locale} />);
    const article = screen.getByRole("article", { name: "ETEC" });

    expect(within(article).getByText(`${view.counter} · ${view.place}`)).toBeInTheDocument();
    expect(within(article).getByText(view.role)).toBeInTheDocument();
    expect(within(article).getByText(view.when)).toBeInTheDocument();
    expect(within(within(article).getByRole("list", { name: ui[locale].inside.highlights })).getAllByRole("listitem")).toHaveLength(view.highlights.length);
    for (const paragraph of view.story) expect(within(article).getByText(paragraph)).toBeInTheDocument();
  });

  it("links to the stop's own site when it has one", () => {
    const { view, interior } = insidePage("etec", "pt")!;
    const { rerender } = render(<StopPage view={{ ...view, site: { href: "https://shop.com", name: "shop.com" } }} interior={interior!} locale="pt" />);
    expect(screen.getByRole("link", { name: ui.pt.inside.visit.replace("{site}", "shop.com") })).toHaveAttribute("href", "https://shop.com");

    rerender(<StopPage view={view} interior={interior!} locale="pt" />);
    expect(screen.queryByRole("link", { name: /shop\.com/ })).toBeNull();
  });

  it("leads back to the walk at the same stop", () => {
    const { view, interior } = insidePage("etec", "pt")!;
    render(<StopPage view={view} interior={interior!} locale="pt" />);

    expect(screen.getByRole("link", { name: ui.pt.inside.back })).toHaveAttribute("href", "/pt#etec");
  });

  it("has a page for every stop with something inside, and none for an unknown id", () => {
    for (const { id } of insideParams()) expect(insidePage(id, "en")).toBeDefined();
    expect(insidePage("nowhere", "en")).toBeUndefined();
  });
});

// Spec §3.8: nothing depends on playing the neighborhood.
describe("NeighborhoodPage", () => {
  it.each(["en", "pt"] as const)("lists every project under the map in %s, with what it is and where it goes", (locale) => {
    render(<InsidePage {...insidePage("projects", locale)!} locale={locale} />);
    const items = within(screen.getByRole("list", { name: ui[locale].projects.list })).getAllByRole("listitem").filter((item) => item.querySelector("h2"));

    expect(items).toHaveLength(projects.length);
    projects.forEach((project, i) => {
      expect(within(items[i]).getByRole("heading", { name: project.name })).toBeInTheDocument();
      expect(within(items[i]).getByText(project.summary[locale])).toBeInTheDocument();
      expect(within(items[i]).getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(project.links.map(({ href }) => href));
    });
  });
});
