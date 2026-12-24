import { act, fireEvent, render } from "@testing-library/react";
import { Activity } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GOING_IN_FRAME_MS, LEAVING_MS } from "@/scene/going-in";
import { ROOM_STEP } from "@/scene/interior";
import { stubCanvasEnvironment } from "@/test/canvas-env";
import { BackToWalk } from "./BackToWalk";
import { RoomAndre } from "./RoomAndre";
import { WayBack } from "./WayBack";

// André, 2026-12-23: going into the TCC a second time showed the page stuck all ink. The router
// keeps a page it left and shows it again later: everything on it must be as new by then.

const router = vi.hoisted(() => ({ push: vi.fn(), prefetch: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));

const AT = 36;
const page = (mode: "visible" | "hidden") => (
  <Activity mode={mode}>
    <WayBack href="/#tcc">
      <svg>
        <RoomAndre andreAt={AT} stand={74} roomWidth={200} />
      </svg>
      <BackToWalk href="/#tcc" label="Back">Back</BackToWalk>
    </WayBack>
  </Activity>
);
const cover = () => document.querySelector("canvas")!;
const andre = () => document.querySelector("[data-andre]")!;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "setInterval", "clearInterval", "clearTimeout", "requestAnimationFrame", "cancelAnimationFrame", "performance"] });
  stubCanvasEnvironment();
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: query !== "(prefers-reduced-motion: reduce)", addEventListener() {}, removeEventListener() {} }));
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  router.push.mockClear();
  sessionStorage.clear();
});

describe("a building's page, shown again by the router", () => {
  it("is clear of the blocks it left under, and can be left again", () => {
    const { getByRole, rerender } = render(page("visible"));
    fireEvent.click(getByRole("link", { name: "Back" }));
    act(() => vi.advanceTimersByTime(LEAVING_MS + 100));
    expect(router.push).toHaveBeenCalledTimes(1);

    rerender(page("hidden"));
    rerender(page("visible"));

    expect(cover().hidden).toBe(true);
    fireEvent.click(getByRole("link", { name: "Back" }));
    act(() => vi.advanceTimersByTime(LEAVING_MS + 100));
    expect(router.push).toHaveBeenCalledTimes(2);
  });

  it("has André back at his place after he walked out of it", () => {
    const { rerender } = render(page("visible"));
    fireEvent.keyDown(window, { key: "ArrowLeft" });
    act(() => vi.advanceTimersByTime((Math.ceil(AT / ROOM_STEP) + 3) * GOING_IN_FRAME_MS));
    fireEvent.keyUp(window, { key: "ArrowLeft" });

    rerender(page("hidden"));
    rerender(page("visible"));

    expect(andre()).toHaveAttribute("data-x", String(AT));
    expect(andre()).toHaveAttribute("data-andre", "standing");
  });
});
