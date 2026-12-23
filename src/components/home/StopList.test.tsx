import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ui } from "@/content/ui";
import { stopView, type StopView } from "@/domain/stop-view";
import { walkStops } from "@/domain/stops";
import { StopDialog } from "./StopDialog";
import { StopList } from "./StopList";

// Issue 008, step 5. Spec §3.2 (HTML parity): every stop also exists as real HTML, with the same
// text as its dialog.

const views = walkStops.map((stop) => stopView(stop, "en"));
const contact = { email: "someone@example.com", links: { linkedin: { href: "#li" }, github: { href: "#gh" } }, resume: { href: "#cv" } };
/** The text a stop's dialog shows once expanded. At Next, and at a stop with a page (its long read), it doesn't expand. */
const dialogTextOf = (view: StopView) => [view.name, view.when, view.role, view.summary, ...(view.kind === "next" || view.inside ? [] : [view.details, ...view.tags])];
const items = (container: HTMLElement) => Array.from(container.querySelectorAll<HTMLElement>("ol > li"));

describe("StopList", () => {
  it("lists every stop in walk order under its heading", () => {
    render(<StopList views={views} locale="en" />);

    const list = screen.getByRole("list", { name: ui.en.stops.title });
    expect(items(list).map((item) => within(item).getByRole("heading").textContent)).toEqual(views.map((view) => view.name));
  });

  it("shows the same text for every stop as its expanded dialog", () => {
    const list = items(render(<StopList views={views} locale="en" />).container);
    const stats = (root: HTMLElement) => within(root).queryByRole("list", { name: ui.en.dialog.stats })?.textContent;

    for (const [index, view] of views.entries()) {
      const item = list[index];
      const { container: dialog, unmount } = render(<StopDialog view={view} locale="en" contact={contact} isPinned={() => true} />);
      const toggle = within(dialog).queryByRole("button", { name: ui.en.dialog.more });
      if (toggle) fireEvent.click(toggle);

      for (const text of dialogTextOf(view)) {
        expect(within(item).getAllByText(text).length, `${view.id}: ${text}`).toBeGreaterThan(0);
        expect(within(dialog).getAllByText(text).length, `${view.id}: ${text}`).toBeGreaterThan(0);
      }
      expect(stats(item), view.id).toBe(stats(dialog));
      unmount();
    }
  });

  it("says the Next stop's invitation in words, and leaves its actions to the footer that follows", () => {
    const { container } = render(<StopList views={views} locale="en" />);
    const next = items(container).at(-1)!;

    expect(within(next).getByText(views.at(-1)!.details)).toBeInTheDocument();
    // Hidden beside the walk, so nothing in it may take focus: an invisible tab stop.
    expect(container.querySelectorAll("a, button, input, [tabindex]")).toHaveLength(0);
  });

  it("draws each stop's art above its text when given it: the vertical path (spec §3.5)", () => {
    const { container } = render(<StopList views={views} locale="en" art={(index) => <div data-testid={`art-${index}`} />} />);

    for (const [index, item] of items(container).entries()) {
      const art = within(item).getByTestId(`art-${index}`);
      expect(art.compareDocumentPosition(within(item).getByRole("heading")) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
  });

  // Spec §3.6: as the path, a stop with a page leads inside its building; beside the walk, the
  // hidden list takes no focus, so the dialog carries the way in.
  it("links each stop with a page inside its building on the path, and nowhere beside the walk", () => {
    const withPage = views.filter((view) => view.inside);
    const { unmount } = render(<StopList views={views} locale="en" art={() => null} />);
    const links = screen.queryAllByRole("link", { name: ui.en.dialog.goInside });

    expect(withPage.length).toBeGreaterThan(0);
    expect(links.map((link) => link.getAttribute("href"))).toEqual(withPage.map((view) => view.inside));
    unmount();
    render(<StopList views={views} locale="en" className="sr-only" />);
    expect(screen.queryAllByRole("link")).toHaveLength(0);
  });

  it("keeps a stop with a page to its short read, as its dialog does: the long read is inside", () => {
    render(<StopList views={views} locale="en" />);

    for (const view of views.filter((each) => each.inside)) expect(screen.queryByText(view.details)).toBeNull();
  });
});
