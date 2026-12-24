import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { stopScroll, walkLayout } from "@/domain/walk";
import { createWalkStore } from "@/engine/walk-store";
import { StopNav } from "./StopNav";

// Issue 007, step 4. Spec §3.2: clicking a timeline dot goes to that stop; the dots stay in sync
// with scroll because they read the same store.

const labels = ["ETEC", "Unicamp", "Symtropy"];
const layout = walkLayout(800, labels.map((_, i) => 1060 + i * 150));

describe("StopNav", () => {
  it("stays out of the banner: no dots until the walk has begun", () => {
    render(<StopNav store={createWalkStore(layout)} labels={labels} label="Stops" onJumpTo={() => {}} />);

    expect(screen.queryByRole("navigation")).toBeNull();
  });

  it("offers one dot per stop, named after it", () => {
    const store = createWalkStore(layout);
    store.setScroll(stopScroll(0, layout), 0);
    render(<StopNav store={store} labels={labels} label="Stops" onJumpTo={() => {}} />);

    expect(screen.getByRole("navigation", { name: "Stops" })).toBeInTheDocument();
    expect(screen.getAllByRole("button").map((button) => button.getAttribute("aria-label"))).toEqual(labels);
  });

  it("marks the current stop, following the walk", () => {
    const store = createWalkStore(layout);
    store.setScroll(stopScroll(0, layout), 0);
    render(<StopNav store={store} labels={labels} label="Stops" onJumpTo={() => {}} />);
    expect(screen.getByRole("button", { current: "step" })).toHaveAccessibleName("ETEC");

    act(() => store.setScroll(stopScroll(1, layout), 10));

    expect(screen.getByRole("button", { current: "step" })).toHaveAccessibleName("Unicamp");
  });

  it("asks to jump to a dot's stop when it's clicked", () => {
    const onJumpTo = vi.fn();
    const store = createWalkStore(layout);
    store.setScroll(stopScroll(0, layout), 0);
    render(<StopNav store={store} labels={labels} label="Stops" onJumpTo={onJumpTo} />);

    fireEvent.click(screen.getByRole("button", { name: "Symtropy" }));

    expect(onJumpTo).toHaveBeenCalledWith(2);
  });
});
