import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LEAVING_MS } from "@/scene/going-in";
import { stubCanvasEnvironment } from "@/test/canvas-env";
import { BackToWalk } from "./BackToWalk";
import { WayBack } from "./WayBack";
import { crossedDoorway } from "./doorway-flag";

// Coming back from a building (André, 2026-12-23): the same transition the other way.

const router = vi.hoisted(() => ({ push: vi.fn(), prefetch: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));

function allowScrollWalk(isAllowed: boolean) {
  vi.stubGlobal("matchMedia", () => ({ matches: isAllowed, addEventListener() {}, removeEventListener() {} }));
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance"] });
  stubCanvasEnvironment();
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  router.push.mockClear();
  sessionStorage.clear();
});

describe("BackToWalk", () => {
  it("covers the page in blocks, then goes back to the walk's stop in the app, coming out of the door", () => {
    allowScrollWalk(true);
    render(
      <WayBack href="/#etec">
        <BackToWalk href="/#etec" label="Back">Back</BackToWalk>
      </WayBack>,
    );

    const isFollowed = fireEvent.click(screen.getByRole("link", { name: "Back" }));
    expect(isFollowed).toBe(false);
    expect(router.push).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(LEAVING_MS + 20));

    expect(router.push).toHaveBeenCalledWith("/#etec", { scroll: false });
    expect(crossedDoorway("out")).toBe(true);
  });

  it("is a plain link to the stop where there's no scroll walk (phones, reduced motion)", () => {
    allowScrollWalk(false);
    render(
      <WayBack href="/#etec">
        <BackToWalk href="/#etec" label="Back">Back</BackToWalk>
      </WayBack>,
    );

    expect(fireEvent.click(screen.getByRole("link", { name: "Back" }))).toBe(true);
  });
});
