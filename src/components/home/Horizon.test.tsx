import { render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubCanvasEnvironment } from "@/test/canvas-env";
import { Horizon } from "./Horizon";

// Issue 006, step 6. The walk's section: the world at walk height, as decoration only.

beforeEach(() => stubCanvasEnvironment());
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Horizon", () => {
  it("is the #horizon target the banner's Walk button scrolls to", () => {
    const { container } = render(<Horizon />);

    expect(container.querySelector("section#horizon")).not.toBeNull();
  });

  it("draws the world on a canvas hidden from assistive tech", () => {
    const { container } = render(<Horizon />);

    expect(container.querySelector("#horizon canvas")).toHaveAttribute("aria-hidden", "true");
  });
});
