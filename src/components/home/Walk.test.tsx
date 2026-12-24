import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { Activity } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ui } from "@/content/ui";
import { stopScroll } from "@/domain/walk";
import type { WalkStore } from "@/engine/walk-store";
import { COMING_OUT_MS, GOING_IN_MS } from "@/scene/going-in";
import { stubCanvasEnvironment } from "@/test/canvas-env";
import { crossedDoorway, markDoorway } from "../inside/doorway-flag";
import { Walk } from "./Walk";

// Issue 007, step 4. Spec §3.2: the scroll-driven walk is for ≥1024px with motion allowed. Every
// other case (and the server render) keeps the banner and the horizon as two static sections.

// The walk's engine needs GSAP and real scrolling; here it only hands over the store, so a test can walk.
const attached = vi.hoisted(() => ({ store: undefined as WalkStore | undefined }));
// The router is the boundary going inside crosses (spec §3.6).
const router = vi.hoisted(() => ({ push: vi.fn(), prefetch: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock("@/engine/scroll-walk", () => ({
  attachScrollWalk: ({ store }: { store: WalkStore }) => {
    attached.store = store;
    return { walkTo: () => {}, isOnStage: () => true, destroy: () => {} };
  },
}));

/** Two stops with a building, so the stage can draw them. */
const IDS = ["symtropy", "advolve"];
const view = (i: number) => ({ id: IDS[i], kind: "work" as const, name: `Stop ${i}`, when: "2024", role: "role", summary: "summary", stats: [] });
const stops = [760, 910].map((x, i) => ({ id: IDS[i], x, place: "campinas" as const, label: `Stop ${i}`, view: view(i) }));
const contact = { name: "Someone", email: "someone@example.com", links: { linkedin: { href: "#li" }, github: { href: "#gh" } }, resume: { href: "#cv" } };
const props = { stops, labels: { nav: "Stops", region: "The walk" }, banner: <h1>André Lucas</h1>, contact, locale: "en" as const };

function allowScrollWalk(isAllowed: boolean) {
  vi.stubGlobal("matchMedia", () => ({ matches: isAllowed, addEventListener() {}, removeEventListener() {} }));
}

// Reset before each test, not after: a walk from the test before can still finish attaching while
// it unmounts, and would leave its own store here.
beforeEach(() => {
  attached.store = undefined;
  stubCanvasEnvironment();
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Walk", () => {
  it("keeps the banner, then the horizon as a vertical path, on small screens or with reduced motion", () => {
    allowScrollWalk(false);
    const { container } = render(<Walk {...props} />);
    const horizon = container.querySelector("#horizon");

    expect(screen.getByRole("heading", { name: "André Lucas" })).toBeInTheDocument();
    // The banner's world, then the world at each stop of the path.
    expect(container.querySelectorAll("canvas")).toHaveLength(1 + stops.length);
    expect(horizon?.querySelectorAll("canvas")).toHaveLength(stops.length);
    expect(horizon).toContainElement(screen.getByRole("list", { name: ui.en.stops.title }));
    expect(horizon).toHaveAttribute("data-state", "idle");
    expect(screen.queryByRole("navigation")).toBeNull();
  });

  it("puts banner and walk on one sticky stage when the scroll walk is allowed", () => {
    allowScrollWalk(true);
    const { container } = render(<Walk {...props} />);

    expect(container.querySelectorAll("canvas")).toHaveLength(1);
    expect(screen.getByRole("region", { name: "The walk" }).querySelector("canvas")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector("#horizon")).not.toBeNull();
  });

  it("puts the banner first in reading order, before the walk's stage", () => {
    allowScrollWalk(true);
    render(<Walk {...props} />);
    const heading = screen.getByRole("heading", { name: "André Lucas" });
    const stage = screen.getByRole("region", { name: "The walk" });

    expect(heading.compareDocumentPosition(stage) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("exposes the avatar's state on the stage, for tests and styling", () => {
    allowScrollWalk(true);
    const { container } = render(<Walk {...props} />);

    expect(container.querySelector("[data-state]")).toHaveAttribute("data-state", "idle");
  });

  it("lists every stop as visible HTML when there's no scroll walk", () => {
    allowScrollWalk(false);
    render(<Walk {...props} />);
    const list = screen.getByRole("list", { name: ui.en.stops.title });

    expect(within(list).getAllByRole("heading").map((heading) => heading.textContent)).toEqual(["Stop 0", "Stop 1"]);
    expect(list.closest(".sr-only")).toBeNull();
  });

  it("keeps the list beside the scroll walk for assistive tech and search, visually hidden", () => {
    allowScrollWalk(true);
    render(<Walk {...props} />);

    expect(screen.getByRole("list", { name: ui.en.stops.title }).closest(".sr-only")).not.toBeNull();
  });

  it("shows the current stop's dialog once the walk reaches it, and none on the banner", async () => {
    allowScrollWalk(true);
    render(<Walk {...props} />);
    const stage = screen.getByRole("region", { name: "The walk" });
    expect(within(stage).queryByRole("heading")).toBeNull();
    await waitFor(() => expect(attached.store).toBeDefined());
    const store = attached.store!;

    act(() => store.setScroll(stopScroll(1, store.layout()), 0));

    expect(within(stage).getByRole("heading", { name: "Stop 1" })).toBeInTheDocument();
  });

  // Spec §3.6: going inside plays the transition on the stage, then opens the page.
  it("goes inside through the transition, then opens the page and tells it how he came", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout"] });
    allowScrollWalk(true);
    const inside = { ...props, stops: stops.map((stop, i) => (i === 1 ? { ...stop, view: { ...stop.view, inside: "/stops/advolve" } } : stop)) };
    render(<Walk {...inside} />);
    await vi.waitFor(() => expect(attached.store).toBeDefined());
    const store = attached.store!;
    act(() => store.setScroll(stopScroll(1, store.layout()), 0));

    fireEvent.click(screen.getByRole("link", { name: ui.en.dialog.goInside }));
    expect(router.push).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(GOING_IN_MS));

    expect(router.push).toHaveBeenCalledWith("/stops/advolve");
    expect(crossedDoorway("in")).toBe(true);
    vi.useRealTimers();
  });

  // Coming back from a building (André, 2026-12-23): at the same stop, not from the banner.
  describe("back from a building", () => {
    beforeEach(() => {
      vi.stubGlobal("scrollTo", () => {});
      window.location.hash = "#advolve";
    });
    afterEach(() => {
      window.location.hash = "";
      sessionStorage.clear();
    });

    it("opens the walk at the stop the link back names, standing there", () => {
      allowScrollWalk(true);
      render(<Walk {...props} />);

      expect(within(screen.getByRole("region", { name: "The walk" })).getByRole("heading", { name: "Stop 1" })).toBeInTheDocument();
    });

    it("comes out of the door when the walk shows again after he went inside (the browser's Back)", async () => {
      vi.useFakeTimers({ toFake: ["setTimeout"] });
      allowScrollWalk(true);
      const inside = { ...props, stops: stops.map((stop, i) => (i === 1 ? { ...stop, view: { ...stop.view, inside: "/stops/advolve" } } : stop)) };
      const shown = (mode: "visible" | "hidden") => (
        <Activity mode={mode}>
          <Walk {...inside} />
        </Activity>
      );
      const { rerender } = render(shown("visible"));
      await vi.waitFor(() => expect(attached.store).toBeDefined());
      fireEvent.click(screen.getByRole("link", { name: ui.en.dialog.goInside }));
      // The router keeps the page hidden while he's inside, and shows it again on Back.
      rerender(shown("hidden"));
      rerender(shown("visible"));

      expect(attached.store!.doorway()?.way).toBe("out");
      vi.useRealTimers();
    });

    it("shows the dialog again even if the walk was hidden while he was coming out (Back and Forward, quickly)", async () => {
      vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
      allowScrollWalk(true);
      const shown = (mode: "visible" | "hidden") => (
        <Activity mode={mode}>
          <Walk {...props} />
        </Activity>
      );
      markDoorway("out");
      const { rerender } = render(shown("visible"));
      const stage = () => document.querySelector("[data-state]")!;
      expect(stage()).toHaveAttribute("data-doorway");
      act(() => vi.advanceTimersByTime(COMING_OUT_MS / 2));

      rerender(shown("hidden"));
      sessionStorage.clear(); // by the time it shows again, the crossing is long past
      rerender(shown("visible"));
      act(() => vi.advanceTimersByTime(COMING_OUT_MS));

      expect(stage()).not.toHaveAttribute("data-doorway");
      vi.useRealTimers();
    });

    it("through the transition, keeps the dialog aside until he has come out of the door", () => {
      vi.useFakeTimers({ toFake: ["setTimeout"] });
      allowScrollWalk(true);
      markDoorway("out");
      render(<Walk {...props} />);
      const dialog = () => within(screen.getByRole("region", { name: "The walk" })).getByRole("heading", { name: "Stop 1" });

      expect(screen.getByRole("region", { name: "The walk" })).toHaveAttribute("data-doorway");
      act(() => vi.advanceTimersByTime(COMING_OUT_MS));
      expect(screen.getByRole("region", { name: "The walk" })).not.toHaveAttribute("data-doorway");
      expect(dialog()).toBeVisible();
      vi.useRealTimers();
    });
  });
});
