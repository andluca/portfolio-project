import { act, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ui } from "@/content/ui";
import { stopScroll, walkLayout } from "@/domain/walk";
import { createWalkStore } from "@/engine/walk-store";
import { Hud } from "./Hud";

// Issue 008, step 4. Spec §3.2: the HUD's stop counter, and the control hint until the first input.

const layout = walkLayout(800, Array.from({ length: 11 }, (_, i) => 1060 + i * 150));

describe("Hud", () => {
  it("stays out of the banner: nothing to read until the walk has begun", () => {
    const { container } = render(<Hud store={createWalkStore(layout)} total={11} locale="en" />);

    expect(container).toHaveTextContent("");
  });

  it("has its live region in place before the first stop, so arriving there is announced", () => {
    const store = createWalkStore(layout);
    render(<Hud store={store} total={11} locale="en" />);
    const status = screen.getByRole("status");

    act(() => store.setScroll(stopScroll(0, layout), 0));

    expect(screen.getByRole("status")).toBe(status);
    expect(status).toHaveTextContent("STOP 01 / 11");
  });

  it("counts the current stop out of all of them, announcing it politely", () => {
    const store = createWalkStore(layout);
    store.setScroll(stopScroll(0, layout), 0);
    render(<Hud store={store} total={11} locale="en" />);
    expect(screen.getByRole("status")).toHaveTextContent("STOP 01 / 11");

    act(() => store.setScroll(stopScroll(4, layout), 10));

    expect(screen.getByRole("status")).toHaveTextContent("STOP 05 / 11");
  });

  it("shows the control hint until the walk first moves, then never again", () => {
    const store = createWalkStore(layout);
    store.setScroll(stopScroll(0, layout), 0);
    render(<Hud store={store} total={11} locale="pt" />);
    expect(screen.getByText(ui.pt.hud.controlHint)).toBeInTheDocument();

    act(() => store.setScroll(stopScroll(1, layout), 10));
    act(() => store.setScroll(stopScroll(0, layout), 20));

    expect(screen.queryByText(ui.pt.hud.controlHint)).toBeNull();
  });
});
