import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Locale } from "@/content/locales";
import { profile } from "@/content/profile";
import { ui } from "@/content/ui";
import { resolveQuickStats, timeline } from "@/domain/quick";
import { formatWhen, walkStops } from "@/domain/stops";
import { QuickView } from "./QuickView";

describe.each<Locale>(["en", "pt"])("QuickView (%s)", (locale) => {
  const t = ui[locale].quick;

  it("introduces André in 30 seconds", () => {
    render(<QuickView locale={locale} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(profile.name);
    expect(screen.getByText(t.title)).toBeInTheDocument();
    expect(screen.getByText(profile.summary[locale])).toBeInTheDocument();
  });

  it("shows the three proof numbers", () => {
    render(<QuickView locale={locale} />);
    const stats = within(screen.getByRole("list", { name: t.stats }));
    expect(stats.getAllByRole("listitem")).toHaveLength(3);
    for (const { value } of resolveQuickStats(profile, walkStops, locale)) {
      expect(stats.getByText(value)).toBeInTheDocument();
    }
  });

  it("offers the resume, LinkedIn, GitHub and the email", () => {
    render(<QuickView locale={locale} />);
    const actions = within(screen.getByRole("navigation", { name: t.actions }));
    expect(actions.getByText(t.resume)).toBeInTheDocument();
    expect(actions.getByText(t.linkedin)).toBeInTheDocument();
    expect(actions.getByText(t.github)).toBeInTheDocument();
    expect(actions.getByText(profile.email)).toBeInTheDocument();
  });

  it("lists the timeline newest first with dates", () => {
    render(<QuickView locale={locale} />);
    const items = within(screen.getByRole("list", { name: t.timeline })).getAllByRole("listitem");
    const expected = timeline(walkStops);
    expect(items).toHaveLength(expected.length);
    expect(items[0]).toHaveTextContent(formatWhen(expected[0], locale));
    expect(items.at(-1)).toHaveTextContent(expected.at(-1)!.org!);
  });

  it("links back to the walk and to the other language", () => {
    render(<QuickView locale={locale} />);
    const walkLinks = screen.getAllByRole("link", { name: new RegExp(t.walk) });
    expect(walkLinks).toHaveLength(2);
    for (const link of walkLinks) expect(link).toHaveAttribute("href", locale === "en" ? "/" : "/pt");
    const other = locale === "en" ? "pt" : "en";
    expect(screen.getByRole("link", { name: ui[locale].localeSwitch[other] })).toHaveAttribute(
      "href",
      other === "en" ? "/quick" : "/pt/quick",
    );
  });
});

describe("QuickView actions", () => {
  it("wires each action to the profile's link for the locale", () => {
    render(<QuickView locale="pt" />);
    const t = ui.pt.quick;
    const expected = [
      [t.resume, profile.resume.pt],
      [t.linkedin, profile.links.linkedin],
      [t.github, profile.links.github],
    ] as const;
    for (const [label, link] of expected) {
      const anchor = screen.getByText(label).closest("a");
      if (link.isPlaceholder) expect(anchor).toHaveAttribute("aria-disabled", "true");
      else expect(anchor).toHaveAttribute("href", link.href);
    }
  });
});
