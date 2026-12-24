import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ui } from "@/content/ui";
import { layoutNeighborhood } from "@/domain/neighborhood";
import { COMING_IN_MS, LEAVING_MS } from "@/scene/going-in";
import { stubCanvasEnvironment } from "@/test/canvas-env";
import { markDoorway } from "./doorway-flag";
import { NeighborhoodMap, STROLL_MS } from "./NeighborhoodMap";
import { WayBack } from "./WayBack";

// Spec §3.8: the projects' neighborhood, played: he walks it in every direction, and the project
// he's at shows its card.

const router = vi.hoisted(() => ({ push: vi.fn(), prefetch: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));

const names = ["Alpha", "Beta", "Gamma", "Delta", "Epsilon"];
const projects = names.map((name) => ({ id: name.toLowerCase(), name, year: "2026", summary: `${name} does things.`, tags: ["TypeScript"], links: [{ href: `https://${name.toLowerCase()}.com`, label: `${name.toLowerCase()}.com` }] }));
const map = layoutNeighborhood(projects.map(({ id }) => id));
const t = ui.en.projects;

const show = () =>
  render(
    <WayBack href="/#projects">
      <NeighborhoodMap map={map} projects={projects} locale="en" name="Projects" role="a neighborhood" back="/#projects">
        <svg />
      </NeighborhoodMap>
    </WayBack>,
  );
const ground = () => screen.getByTestId("ground");
const at = () => ({ x: Number(ground().style.getPropertyValue("--x")), y: Number(ground().style.getPropertyValue("--y")) });
const card = () => within(screen.getByRole("status"));
const frames = (n: number) => act(() => vi.advanceTimersByTime(n * STROLL_MS));
const hold = (key: string, n: number) => {
  fireEvent.keyDown(window, { key });
  frames(n);
  fireEvent.keyUp(window, { key });
  frames(1);
};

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

describe("NeighborhoodMap", () => {
  it("starts where he comes in, saying what the place is and how to walk it", () => {
    show();

    expect(at()).toEqual(map.entrance);
    expect(card().getByText("Projects")).toBeInTheDocument();
    expect(card().getByText(t.hint)).toBeInTheDocument();
  });

  it("walks in every direction while the keys are held, and stops when they're let go", () => {
    show();
    const { x, y } = map.entrance;

    hold("ArrowRight", 4);
    const right = at();
    hold("s", 3);
    const down = at();
    frames(20);

    expect(right.x).toBeGreaterThan(x);
    expect(right.y).toBe(y);
    expect(down.y).toBeGreaterThan(y);
    expect(at()).toEqual(down);
  });

  it("shows the card of the project he walks up to, with its links", () => {
    show();
    hold("ArrowRight", 30);

    expect(card().getByText(/^(Alpha|Beta)$/)).toBeInTheDocument();
    expect(card().getByRole("link", { name: /(alpha|beta)\.com/ })).toHaveAttribute("href", expect.stringMatching(/^https:\/\/(alpha|beta)\.com$/));
  });

  it("takes him to a building's door when its name is pressed, on another street too", () => {
    show();
    fireEvent.click(screen.getByRole("button", { name: "Epsilon" }));
    frames(600);

    expect(at()).toEqual(map.lots[4].door);
    expect(card().getByText("Epsilon does things.")).toBeInTheDocument();
  });

  it("lets a key take over from a walk he was sent on", () => {
    show();
    fireEvent.click(screen.getByRole("button", { name: "Delta" }));
    frames(5);
    hold("ArrowDown", 2);
    const after = at();
    frames(60);

    expect(at()).toEqual(after);
  });

  it("leaves the keys to the page once the text covers the map", () => {
    show();
    vi.stubGlobal("scrollY", 2_000);
    hold("ArrowRight", 5);

    expect(at()).toEqual(map.entrance);
  });

  it("goes back to the walk out the end of the street he came in by", () => {
    show();
    hold("ArrowLeft", 20);
    act(() => vi.advanceTimersByTime(LEAVING_MS + 100));

    expect(router.push).toHaveBeenCalledWith("/#projects", { scroll: false });
  });

  it("walks him in from the gateway once the blocks clear, arriving through the transition", () => {
    markDoorway("in");
    show();
    expect(at().x).toBeLessThan(map.entrance.x);

    act(() => vi.advanceTimersByTime(COMING_IN_MS));
    frames(40);

    expect(at()).toEqual(map.entrance);
  });
});
