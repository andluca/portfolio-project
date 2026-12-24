import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ui } from "@/content/ui";
import type { StopView } from "@/domain/stop-view";
import { StopDialog } from "./StopDialog";

// Issue 008, step 3. Spec §3.2: a dialog that reads in about 3 seconds, its long read inside the
// building (§3.6). §3.3: at Next the dialog is the invitation to get in touch.

const view = (overrides: Partial<StopView> = {}): StopView => ({
  id: "evidenceone",
  kind: "work",
  name: "EvidenceOne",
  when: "Oct 2025 – now",
  role: "co-founder · engineering lead",
  summary: "My product.",
  stats: [{ value: "≃960", label: "users" }],
  ...overrides,
});
const contact = { name: "Someone", email: "someone@example.com", links: { linkedin: { href: "https://li.example" }, github: { href: "https://gh.example" } }, resume: { href: "/cv.pdf" } };
const t = ui.en.dialog;

function show(props: Partial<Parameters<typeof StopDialog>[0]> = {}) {
  return render(<StopDialog view={view()} locale="en" contact={contact} isPinned={() => true} {...props} />);
}

describe("StopDialog", () => {
  it("reads short: name, dates, role, summary and the numbers", () => {
    show();

    expect(screen.getByRole("heading", { name: "EvidenceOne" })).toBeInTheDocument();
    for (const text of ["Oct 2025 – now", "co-founder · engineering lead", "My product."]) {
      expect(screen.getByText(text)).toBeInTheDocument();
    }
    expect(screen.getByRole("list", { name: t.stats })).toHaveTextContent("≃960 users");
  });

  it("leaves ↑ and ↓ to scroll the page at a stop with nothing inside", () => {
    show();

    for (const key of ["ArrowUp", "ArrowDown"]) expect(fireEvent.keyDown(window, { key }), key).toBe(true);
  });

  it("is the invitation at the Next stop: email, LinkedIn and resume", () => {
    show({ view: view({ id: "next", kind: "next", name: ui.en.next.title, stats: [] }) });

    expect(screen.getByRole("heading", { name: ui.en.next.title })).toBeInTheDocument();
    expect(screen.getByText("someone@example.com")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: ui.en.next.linkedin })).toHaveAttribute("href", "https://li.example");
    expect(screen.getByRole("link", { name: new RegExp(ui.en.next.resume) })).toHaveAttribute("href", "/cv.pdf");
  });

  it("has nothing inside at Next: ↑, E and Enter are left alone", () => {
    show({ view: view({ id: "next", kind: "next", name: ui.en.next.title, stats: [] }) });

    for (const key of ["ArrowUp", "e", "Enter"]) {
      const isHandled = !fireEvent.keyDown(window, { key });

      expect(isHandled, key).toBe(false);
    }
  });

  // Spec §3.6: a stop with a page has a way into its building.
  describe("going inside", () => {
    const goInside = () => screen.queryByRole("link", { name: t.goInside });

    it("links a stop with a page to the page inside its building", () => {
      show({ view: view({ inside: "/stops/etec" }) });

      expect(goInside()).toHaveAttribute("href", "/stops/etec");
    });

    it("goes in with E, ↑ or Enter at a stop with a page", () => {
      for (const key of ["e", "E", "ArrowUp", "Enter"]) {
        const onGoInside = vi.fn();
        const { unmount } = show({ view: view({ inside: "/stops/etec" }), onGoInside });

        fireEvent.keyDown(window, { key });

        expect(onGoInside, key).toHaveBeenCalledWith("/stops/etec");
        unmount();
      }
    });

    it("leaves Enter to the control it's on, and every key once the walk is off screen", () => {
      const onGoInside = vi.fn();
      show({ view: view({ inside: "/stops/etec" }), onGoInside });
      fireEvent.keyDown(goInside()!, { key: "Enter" });
      show({ view: view({ id: "off", inside: "/stops/off" }), onGoInside, isPinned: () => false });
      fireEvent.keyDown(document.body, { key: "ArrowUp" });

      expect(onGoInside).not.toHaveBeenCalledWith("/stops/off");
      expect(onGoInside).toHaveBeenCalledTimes(1);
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
