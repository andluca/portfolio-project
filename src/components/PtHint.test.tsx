import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ui } from "@/content/ui";
import { PT_HINT_STORAGE_KEY } from "@/domain/pt-hint";
import { PtHint } from "./PtHint";

// Issue 005, step 4. Spec §2.2: a one-time, dismissible "Ver em português?" on EN pages.
// "Once": showing it marks it done, so the next page or visit doesn't repeat it.

function browserLanguages(...languages: string[]) {
  vi.spyOn(navigator, "languages", "get").mockReturnValue(languages);
}

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

const prompt = () => screen.queryByRole("link", { name: ui.en.ptHint.prompt });

describe("PtHint", () => {
  it("invites a Portuguese-preferring browser to the PT version of the same page", () => {
    browserLanguages("pt-BR", "en-US");
    render(<PtHint locale="en" page="quick" />);

    expect(prompt()).toHaveAttribute("href", "/pt/quick");
    expect(prompt()).toHaveAttribute("lang", "pt-BR");
  });

  it("stays hidden for a browser that prefers English", () => {
    browserLanguages("en-US", "pt-BR");
    render(<PtHint locale="en" page="home" />);

    expect(prompt()).toBeNull();
  });

  it("stays hidden once dismissed or once the locale was switched", () => {
    browserLanguages("pt-BR");
    localStorage.setItem(PT_HINT_STORAGE_KEY, "1");
    render(<PtHint locale="en" page="home" />);

    expect(prompt()).toBeNull();
  });

  it("hides on 'No thanks'", () => {
    browserLanguages("pt-BR");
    render(<PtHint locale="en" page="home" />);

    fireEvent.click(screen.getByRole("button", { name: ui.en.ptHint.dismiss }));

    expect(prompt()).toBeNull();
  });

  it("shows once: the next page load doesn't repeat it, even if it was ignored", () => {
    browserLanguages("pt-BR");
    const { unmount } = render(<PtHint locale="en" page="home" />);
    expect(prompt()).not.toBeNull();
    unmount();

    render(<PtHint locale="en" page="quick" />);

    expect(prompt()).toBeNull();
  });

  it("never shows on Portuguese pages", () => {
    browserLanguages("pt-BR");
    render(<PtHint locale="pt" page="home" />);

    expect(prompt()).toBeNull();
  });

  it("still works when storage is unavailable: shows on every visit, and hides on dismiss", () => {
    browserLanguages("pt-BR");
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const { unmount } = render(<PtHint locale="en" page="home" />);
    unmount();
    render(<PtHint locale="en" page="home" />);

    expect(prompt()).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: ui.en.ptHint.dismiss }));
    expect(prompt()).toBeNull();
  });
});
