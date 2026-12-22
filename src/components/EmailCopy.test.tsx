import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ui } from "@/content/ui";
import { EmailCopy } from "./EmailCopy";

const EMAIL = "someone@example.com";
const labels = ui.en.next;

function fakeClipboard() {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
  return writeText;
}

afterEach(() => {
  Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true });
});

describe("EmailCopy", () => {
  it("always shows the address as text", () => {
    render(<EmailCopy email={EMAIL} labels={labels} />);
    expect(screen.getByText(EMAIL)).toBeInTheDocument();
  });

  it("copies the address and confirms it", async () => {
    const writeText = fakeClipboard();
    render(<EmailCopy email={EMAIL} labels={labels} />);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: labels.copyEmail })));
    expect(writeText).toHaveBeenCalledWith(EMAIL);
    expect(screen.getByRole("status")).toHaveTextContent(labels.copied);
  });

  it("offers no copy button when the browser has no clipboard API", () => {
    render(<EmailCopy email={EMAIL} labels={labels} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("EmailCopy when the clipboard refuses", () => {
  it("stays quiet and keeps the address visible", async () => {
    const writeText = fakeClipboard();
    writeText.mockRejectedValue(new Error("denied"));
    render(<EmailCopy email={EMAIL} labels={labels} />);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: labels.copyEmail })));
    expect(screen.getByRole("status")).toHaveTextContent("");
    expect(screen.getByText(EMAIL)).toBeInTheDocument();
  });
});
