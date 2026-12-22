import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { ui } from "@/content/ui";
import { PT_HINT_STORAGE_KEY } from "@/domain/pt-hint";
import { LocaleToggle } from "./LocaleToggle";

beforeEach(() => localStorage.clear());

describe("LocaleToggle", () => {
  it("links to the same page in the other locale, marked with that language", () => {
    render(<LocaleToggle locale="en" page="quick" />);
    const link = screen.getByRole("link", { name: ui.en.localeSwitch.pt });

    expect(link).toHaveAttribute("href", "/pt/quick");
    expect(link).toHaveAttribute("lang", "pt-BR");
  });

  it("links Portuguese pages back to the unprefixed English page", () => {
    render(<LocaleToggle locale="pt" page="home" />);

    expect(screen.getByRole("link", { name: ui.pt.localeSwitch.en })).toHaveAttribute("href", "/");
  });

  it("remembers that the visitor chose a locale, so the PT hint doesn't show again", () => {
    render(<LocaleToggle locale="en" page="home" />);

    fireEvent.click(screen.getByRole("link", { name: ui.en.localeSwitch.pt }));

    expect(localStorage.getItem(PT_HINT_STORAGE_KEY)).not.toBeNull();
  });
});
