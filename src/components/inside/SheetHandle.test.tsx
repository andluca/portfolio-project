import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SheetHandle } from "./SheetHandle";

// André, 2026-12-23: the page's text is a sheet over the room, pulled up to read and down to see
// the room. Scroll moves it; the handle pulls it by hand.

const HANDLE_TOP = 670;
let scrollTo: ReturnType<typeof vi.fn>;

function setScroll(y: number) {
  Object.defineProperty(window, "scrollY", { configurable: true, value: y });
}

beforeEach(() => {
  scrollTo = vi.fn();
  vi.stubGlobal("scrollTo", scrollTo);
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  setScroll(0);
  render(
    <article>
      <SheetHandle label="Pull up to read" />
    </article>,
  );
  // The handle sits at HANDLE_TOP in the page: on screen, it moves with the scroll.
  vi.spyOn(screen.getByRole("button"), "getBoundingClientRect").mockImplementation(() => ({ top: HANDLE_TOP - window.scrollY }) as DOMRect);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const handle = () => screen.getByRole("button", { name: "Pull up to read" });
const lastTop = () => scrollTo.mock.calls.at(-1)?.[0].top;

describe("SheetHandle", () => {
  it("opens the sheet over the room when tapped, and closes it when tapped again", () => {
    fireEvent.click(handle());
    const open = lastTop();
    expect(open).toBeGreaterThan(0);

    setScroll(open);
    fireEvent.click(handle());
    expect(lastTop()).toBe(0);
  });

  it("pulls the sheet up or down by hand, as far as it's dragged", () => {
    fireEvent.pointerDown(handle(), { clientY: 600, pointerId: 1 });
    fireEvent.pointerMove(handle(), { clientY: 480, pointerId: 1 });
    expect(lastTop()).toBe(120);

    fireEvent.pointerMove(handle(), { clientY: 560, pointerId: 1 });
    expect(lastTop()).toBe(40);
  });
});
