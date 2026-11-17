import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { pageMeta } from "@/content/meta";
import { ui } from "@/content/ui";
import { PlaceholderPage } from "./PlaceholderPage";

describe("PlaceholderPage", () => {
  it("shows the page heading in the page's locale", () => {
    render(<PlaceholderPage locale="pt" page="quick" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(pageMeta.pt.quick.heading);
  });

  it("links to the same page in the other locale, marked with that language", () => {
    render(<PlaceholderPage locale="en" page="quick" />);
    const link = screen.getByRole("link", { name: ui.en.localeSwitch.pt });
    expect(link).toHaveAttribute("href", "/pt/quick");
    expect(link).toHaveAttribute("lang", "pt-BR");
  });

  it("links Portuguese pages back to the unprefixed English page", () => {
    render(<PlaceholderPage locale="pt" page="home" />);
    expect(screen.getByRole("link", { name: ui.pt.localeSwitch.en })).toHaveAttribute("href", "/");
  });
});
