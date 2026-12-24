import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Locale } from "@/content/locales";
import { profile } from "@/content/profile";
import { quick } from "@/content/quick";
import { ui } from "@/content/ui";
import { walkStops } from "@/domain/stops";
import { QuickView } from "./QuickView";

// Spec §3.4: made to be scanned, so what matters is on the page as headings and links.
describe.each<Locale>(["en", "pt"])("QuickView (%s)", (locale) => {
  const t = ui[locale].quick;
  const section = (title: string) => within(screen.getByRole("heading", { level: 2, name: title }).closest("section")!);

  it("opens with who he is and how to reach him: the resume to download, LinkedIn, GitHub and the email", () => {
    render(<QuickView locale={locale} />);
    const actions = within(screen.getByRole("navigation", { name: t.actions }));

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(profile.name);
    for (const sentence of quick.headline) expect(screen.getByText(sentence[locale])).toBeInTheDocument();
    expect(actions.getByRole("link", { name: ui[locale].next.resume })).toHaveAttribute("href", profile.resume[locale].href);
    expect(actions.getByRole("link", { name: ui[locale].next.resume })).toHaveAttribute("download", expect.stringContaining(profile.name));
    expect(actions.getByRole("link", { name: ui[locale].next.linkedin })).toHaveAttribute("href", profile.links.linkedin.href);
    expect(actions.getByRole("link", { name: ui[locale].next.github })).toHaveAttribute("href", profile.links.github.href);
    expect(actions.getByText(profile.email)).toBeInTheDocument();
  });

  it("tells each win in its heading alone, with the way to its proof", () => {
    render(<QuickView locale={locale} />);
    const wins = section(t.wins);

    for (const { value, unit } of quick.wins) expect(wins.getByRole("heading", { name: `${value[locale]} ${unit[locale]}` })).toBeInTheDocument();
    expect(wins.getAllByRole("link", { name: t.see })).toHaveLength(quick.wins.length);
  });

  it("says where he worked and what came of it, latest first, and leaves the projects out", () => {
    render(<QuickView locale={locale} />);
    const latest = walkStops.findLast((stop) => stop.kind === "work")!;
    const jobs = section(t.work).getAllByRole("listitem");

    expect(within(jobs[0]).getByRole("heading", { name: latest.org })).toBeInTheDocument();
    expect(within(jobs[0]).getByText(latest.result![locale])).toBeInTheDocument();
    expect(screen.queryByText(walkStops.find((stop) => stop.id === "projects")!.role[locale])).toBeNull();
  });

  it("leads to the walk and to the other language", () => {
    render(<QuickView locale={locale} />);
    const other = locale === "en" ? "pt" : "en";

    expect(screen.getByRole("link", { name: t.walk })).toHaveAttribute("href", locale === "en" ? "/" : "/pt");
    expect(screen.getByRole("link", { name: ui[locale].localeSwitch[other] })).toHaveAttribute("href", other === "en" ? "/quick" : "/pt/quick");
  });
});
