import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ui } from "@/content/ui";
import { stopScroll } from "@/domain/walk";
import type { WalkStore } from "@/engine/walk-store";
import { GOING_IN_MS } from "@/scene/going-in";
import { stubCanvasEnvironment } from "@/test/canvas-env";
import { takeGoingIn } from "../inside/going-in-flag";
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

const view = (i: number) => ({ id: `s${i}`, kind: "work" as const, name: `Stop ${i}`, when: "2024", role: "role", summary: "summary", details: "details", tags: [], stats: [] });
const stops = [760, 910].map((x, i) => ({ id: `s${i}`, x, kind: "work" as const, emphasis: "regular" as const, place: "campinas" as const, label: `Stop ${i}`, view: view(i) }));
const contact = { email: "someone@example.com", links: { linkedin: { href: "#li" }, github: { href: "#gh" } }, resume: { href: "#cv" } };
const props = { stops, labels: { nav: "Stops", region: "The walk" }, banner: <h1>André Lucas</h1>, contact, locale: "en" as const };

function allowScrollWalk(isAllowed: boolean) {
  vi.stubGlobal("matchMedia", () => ({ matches: isAllowed, addEventListener() {}, removeEventListener() {} }));
}

beforeEach(() => stubCanvasEnvironment());
afterEach(() => {
  attached.store = undefined;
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
    const inside = { ...props, stops: stops.map((stop, i) => (i === 1 ? { ...stop, view: { ...stop.view, inside: "/stops/s1" } } : stop)) };
    render(<Walk {...inside} />);
    await vi.waitFor(() => expect(attached.store).toBeDefined());
    const store = attached.store!;
    act(() => store.setScroll(stopScroll(1, store.layout()), 0));

    fireEvent.click(screen.getByRole("link", { name: ui.en.dialog.goInside }));
    expect(router.push).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(GOING_IN_MS));

    expect(router.push).toHaveBeenCalledWith("/stops/s1");
    expect(takeGoingIn()).toBe(true);
    vi.useRealTimers();
  });
});
