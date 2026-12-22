import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PixelArt } from "./PixelArt";

// Issue 010: pixel art drawn in HTML keeps the pixel rules. Its size, rounded to whole device
// pixels by CSS, is checked in a real browser (tests/e2e/banner.spec.ts).

describe("PixelArt", () => {
  const svg = () =>
    render(
      <PixelArt width={10} height={4} pixelSize={3}>
        <rect x={0} y={0} width={1} height={1} />
      </PixelArt>,
    ).container.querySelector("svg")!;

  it("draws in art-pixel coordinates", () => {
    expect(svg()).toHaveAttribute("viewBox", "0 0 10 4");
  });

  it("is decoration: assistive tech skips it", () => {
    expect(svg()).toHaveAttribute("aria-hidden", "true");
  });
});
