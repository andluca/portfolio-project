import { act, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { COMING_IN_MS, GOING_IN_FRAME_MS, LEAVING_MS, walkIn } from "@/scene/going-in";
import { ROOM_STEP } from "@/scene/interior";
import { stubCanvasEnvironment } from "@/test/canvas-env";
import { markDoorway } from "./doorway-flag";
import { RoomAndre } from "./RoomAndre";
import { WayBack } from "./WayBack";

// André, 2026-12-23: inside, the arrows walk him around the room; out the way he came in, he's
// back on the walk.

const router = vi.hoisted(() => ({ push: vi.fn(), prefetch: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));

const AT = 36;
const show = () =>
  render(
    <WayBack href="/#etec">
      <svg>
        <RoomAndre andreAt={AT} stand={74} roomWidth={200} />
      </svg>
    </WayBack>,
  );
const andre = () => document.querySelector("[data-andre]")!;
const x = () => Number(andre().getAttribute("data-x"));
const frames = (n: number) => act(() => vi.advanceTimersByTime(n * GOING_IN_FRAME_MS));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "setInterval", "clearInterval", "clearTimeout", "requestAnimationFrame", "cancelAnimationFrame", "performance"] });
  stubCanvasEnvironment();
  // After the canvas stubs, which stub matchMedia too: the scroll walk is on, reduced motion off.
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: query !== "(prefers-reduced-motion: reduce)", addEventListener() {}, removeEventListener() {} }));
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  router.push.mockClear();
  sessionStorage.clear();
});

describe("RoomAndre", () => {
  it("stands at his place in the room", () => {
    show();

    expect(andre()).toHaveAttribute("data-andre", "standing");
    expect(x()).toBe(AT);
  });

  it("walks while an arrow is held, facing the way he goes, and stands when it's let go", () => {
    show();

    fireEvent.keyDown(window, { key: "ArrowRight" });
    frames(3);
    expect(x()).toBe(AT + 3 * ROOM_STEP);
    expect(andre()).toHaveAttribute("data-andre", "walking");
    fireEvent.keyUp(window, { key: "ArrowRight" });
    frames(1);
    expect(andre()).toHaveAttribute("data-andre", "standing");

    fireEvent.keyDown(window, { key: "a" });
    frames(1);
    expect(andre()).toHaveAttribute("data-facing", "left");
  });

  it("walks out the way he came in, and the page takes him back to the walk", () => {
    show();

    fireEvent.keyDown(window, { key: "ArrowLeft" });
    frames(Math.ceil(AT / ROOM_STEP) + 1);
    act(() => vi.advanceTimersByTime(LEAVING_MS + 100));

    expect(router.push).toHaveBeenCalledWith("/#etec", { scroll: false });
  });

  it("walks in from the door once the blocks clear, arriving through the transition", () => {
    markDoorway("in");
    show();
    expect(x()).toBe(walkIn(AT).from);

    act(() => vi.advanceTimersByTime(COMING_IN_MS));
    frames(walkIn(AT).steps + 1);

    expect(x()).toBe(AT);
    expect(andre()).toHaveAttribute("data-andre", "standing");
  });
});
