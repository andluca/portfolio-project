import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubCanvasEnvironment } from "@/test/canvas-env";
import { Walk } from "./Walk";

// Issue 007, step 4. Spec §3.2: the scroll-driven walk is for ≥1024px with motion allowed. Every
// other case (and the server render) keeps the banner and the horizon as two static sections.

vi.mock("@/engine/scroll-walk", () => ({ attachScrollWalk: () => ({ walkTo: () => {}, destroy: () => {} }) }));

const stops = [760, 910].map((x, i) => ({ x, kind: "work" as const, emphasis: "regular" as const, label: `Stop ${i}` }));
const props = { stops, labels: { nav: "Stops", region: "The walk" }, banner: <h1>André Lucas</h1> };

function allowScrollWalk(isAllowed: boolean) {
  vi.stubGlobal("matchMedia", () => ({ matches: isAllowed, addEventListener() {}, removeEventListener() {} }));
}

beforeEach(() => stubCanvasEnvironment());
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Walk", () => {
  it("keeps the banner and the horizon as two static sections on small screens or with reduced motion", () => {
    allowScrollWalk(false);
    const { container } = render(<Walk {...props} />);

    expect(screen.getByRole("heading", { name: "André Lucas" })).toBeInTheDocument();
    expect(container.querySelectorAll("canvas")).toHaveLength(2);
    expect(container.querySelector("section#horizon canvas")).not.toBeNull();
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
});
