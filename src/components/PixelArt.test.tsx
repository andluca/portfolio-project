import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PixelArt } from "./PixelArt";

// Issue 010: pixel art drawn in HTML keeps the pixel rules: every art pixel covers whole device pixels.

describe("PixelArt", () => {
  afterEach(() => vi.unstubAllGlobals());

  function renderAt(dpr: number) {
    vi.stubGlobal("devicePixelRatio", dpr);
    vi.stubGlobal("matchMedia", () => ({ addEventListener() {}, removeEventListener() {} }));
    const { container } = render(
      <PixelArt width={10} height={4} pixelSize={3}>
        <rect x={0} y={0} width={1} height={1} />
      </PixelArt>,
    );
    return container.querySelector("svg")!;
  }

  it("draws its art pixels at the asked size on a 1× screen", () => {
    const svg = renderAt(1);
    expect(svg).toHaveAttribute("viewBox", "0 0 10 4");
    expect(svg.style.width).toBe("30px");
    expect(svg.style.height).toBe("12px");
  });

  it("rounds the size to whole device pixels at 125%", () => {
    const svg = renderAt(1.25);
    expect(svg.style.width).toBe("32px");
    expect(svg.style.height).toBe("12.8px");
  });

  it("is decoration: assistive tech skips it", () => {
    expect(renderAt(1)).toHaveAttribute("aria-hidden", "true");
  });
});
