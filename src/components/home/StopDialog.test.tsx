import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ui } from "@/content/ui";
import type { StopView } from "@/domain/stop-view";
import { StopDialog } from "./StopDialog";

// Issue 008, step 3. Spec §3.2: a short dialog that reads in about 3 seconds, expanded on demand
// (Enter, ↑, E or "more") with details and tags; Esc, ↓ or walking away collapses it; focus moves
// in and comes back. §3.3: at Next the dialog is the invitation to get in touch.

const view = (overrides: Partial<StopView> = {}): StopView => ({
  id: "evidenceone",
  kind: "work",
  name: "EvidenceOne",
  when: "Oct 2025 – now",
  role: "co-founder · engineering lead",
  summary: "My product.",
  details: "The long story.",
  tags: ["NestJS", "TypeScript"],
  stats: [{ value: "≃960", label: "users" }],
  ...overrides,
});
const contact = { email: "someone@example.com", links: { linkedin: { href: "https://li.example" }, github: { href: "https://gh.example" } }, resume: { href: "/cv.pdf" } };
const t = ui.en.dialog;

function show(props: Partial<Parameters<typeof StopDialog>[0]> = {}) {
  return render(<StopDialog view={view()} locale="en" contact={contact} isPinned={() => true} {...props} />);
}
const more = () => screen.getByRole("button", { name: t.more });
const details = () => screen.queryByText("The long story.");

describe("StopDialog", () => {
  it("reads short by default: name, dates, role, summary and the numbers, no details", () => {
    show();

    expect(screen.getByRole("heading", { name: "EvidenceOne" })).toBeInTheDocument();
    for (const text of ["Oct 2025 – now", "co-founder · engineering lead", "My product."]) {
      expect(screen.getByText(text)).toBeInTheDocument();
    }
    expect(screen.getByRole("list", { name: t.stats })).toHaveTextContent("≃960 users");
    expect(details()).toBeNull();
    expect(more()).toHaveAttribute("aria-expanded", "false");
  });

  it("expands on 'more', moving focus into the details and tags; 'less' collapses and returns focus", () => {
    show();

    fireEvent.click(more());
    expect(details()).toBeInTheDocument();
    expect(screen.getByText("NestJS")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: t.less })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("list", { name: t.tags }).closest("[tabindex='-1']")).toHaveFocus();

    fireEvent.click(screen.getByRole("button", { name: t.less }));
    expect(details()).toBeNull();
    expect(more()).toHaveFocus();
  });

  it("expands on ↑, E (either case) or Enter", () => {
    for (const key of ["ArrowUp", "e", "E", "Enter"]) {
      const { unmount } = show();

      fireEvent.keyDown(window, { key });

      expect(details(), key).toBeInTheDocument();
      unmount();
    }
  });

  it("collapses on Esc or ↓", () => {
    for (const key of ["Escape", "ArrowDown"]) {
      const { unmount } = show();
      fireEvent.click(more());

      fireEvent.keyDown(window, { key });

      expect(details(), key).toBeNull();
      unmount();
    }
  });

  it("leaves Enter to the control it's on: a focused button acts itself, nothing expands", () => {
    show();

    fireEvent.keyDown(more(), { key: "Enter" });

    expect(details()).toBeNull();
  });

  it("keeps ↑ in the expanded dialog, so it doesn't scroll the walk back a step", () => {
    show();
    fireEvent.click(more());

    const isHandled = !fireEvent.keyDown(window, { key: "ArrowUp" });

    expect(isHandled).toBe(true);
    expect(details()).toBeInTheDocument();
  });

  it("leaves ↓ to scroll the page while the dialog is short", () => {
    show();
    const isHandled = !fireEvent.keyDown(window, { key: "ArrowDown" });

    expect(isHandled).toBe(false);
  });

  it("ignores its keys while the walk isn't pinned on screen (in the footer, ↑ still scrolls)", () => {
    show({ isPinned: () => false });

    fireEvent.keyDown(window, { key: "ArrowUp" });

    expect(details()).toBeNull();
  });

  it("collapses when the walk moves to another stop", () => {
    const { rerender } = show();
    fireEvent.click(more());

    rerender(<StopDialog view={view({ id: "doctor-assistant", name: "Doctor Assistant" })} locale="en" contact={contact} isPinned={() => true} />);

    expect(screen.queryByText("The long story.")).toBeNull();
    expect(screen.getByRole("button", { name: t.more })).toHaveAttribute("aria-expanded", "false");
  });

  it("leaves focus where the visitor moved it: walking away from a dot keeps focus on the dot", () => {
    const { rerender } = render(
      <>
        <StopDialog view={view()} locale="en" contact={contact} isPinned={() => true} />
        <button type="button">dot</button>
      </>,
    );
    fireEvent.click(more());
    const dot = screen.getByRole("button", { name: "dot" });
    dot.focus();

    rerender(
      <>
        <StopDialog view={view({ id: "doctor-assistant" })} locale="en" contact={contact} isPinned={() => true} />
        <button type="button">dot</button>
      </>,
    );

    expect(dot).toHaveFocus();
  });

  it("returns focus from the details when walking away takes them", () => {
    const { rerender } = show();
    fireEvent.click(more());

    rerender(<StopDialog view={view({ id: "doctor-assistant" })} locale="en" contact={contact} isPinned={() => true} />);

    expect(more()).toHaveFocus();
  });

  it("is the invitation at the Next stop: email, LinkedIn and resume, no 'more'", () => {
    show({ view: view({ id: "next", kind: "next", name: ui.en.next.title, stats: [], tags: [] }) });

    expect(screen.getByRole("heading", { name: ui.en.next.title })).toBeInTheDocument();
    expect(screen.getByText("someone@example.com")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: ui.en.next.linkedin })).toHaveAttribute("href", "https://li.example");
    expect(screen.getByRole("link", { name: new RegExp(ui.en.next.resume) })).toHaveAttribute("href", "/cv.pdf");
    expect(screen.queryByRole("button", { name: t.more })).toBeNull();
  });

  it("has nothing to expand at Next: ↑, E and Enter are left alone", () => {
    show({ view: view({ id: "next", kind: "next", name: ui.en.next.title, stats: [], tags: [] }) });

    for (const key of ["ArrowUp", "e", "Enter"]) {
      const isHandled = !fireEvent.keyDown(window, { key });

      expect(isHandled, key).toBe(false);
      expect(details(), key).toBeNull();
    }
  });

  // Spec §3.6: a stop with a page has a way into its building.
  describe("going inside", () => {
    const goInside = () => screen.queryByRole("link", { name: t.goInside });

    it("links a stop with a page to the page inside its building", () => {
      show({ view: view({ inside: "/stops/etec" }) });

      expect(goInside()).toHaveAttribute("href", "/stops/etec");
    });

    // André, 2026-12-23: the page is the stop's long read, so its card doesn't expand too.
    it("offers the way in instead of 'more' at a stop with a page", () => {
      show({ view: view({ inside: "/stops/etec" }) });

      expect(screen.queryByRole("button", { name: t.more })).toBeNull();
      expect(screen.queryByText("The long story.")).toBeNull();
    });

    it("goes in with the keys that expand a card, E, ↑ or Enter, at a stop with a page", () => {
      for (const key of ["e", "ArrowUp", "Enter"]) {
        const onGoInside = vi.fn();
        const { unmount } = show({ view: view({ inside: "/stops/etec" }), onGoInside });

        fireEvent.keyDown(window, { key });

        expect(onGoInside, key).toHaveBeenCalledWith("/stops/etec");
        unmount();
      }
    });

    it("offers no way in at a stop without a page", () => {
      show();

      expect(goInside()).toBeNull();
    });

    it("goes in through the walk's transition instead of loading the page at once", () => {
      const onGoInside = vi.fn();
      show({ view: view({ inside: "/stops/etec" }), onGoInside });

      const isFollowed = fireEvent.click(goInside()!);

      expect(onGoInside).toHaveBeenCalledWith("/stops/etec");
      expect(isFollowed).toBe(false);
    });

    it("leaves a click that opens a new tab to the browser", () => {
      const onGoInside = vi.fn();
      show({ view: view({ inside: "/stops/etec" }), onGoInside });

      fireEvent.click(goInside()!, { ctrlKey: true });

      expect(onGoInside).not.toHaveBeenCalled();
    });
  });
});
