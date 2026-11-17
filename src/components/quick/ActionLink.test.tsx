import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ActionLink } from "./ActionLink";

describe("ActionLink", () => {
  it("links to its target when it's real", () => {
    render(<ActionLink href="/resume.pdf">Resume</ActionLink>);
    expect(screen.getByRole("link", { name: "Resume" })).toHaveAttribute("href", "/resume.pdf");
  });

  it("is a disabled, unfocusable stand-in while it's a placeholder", () => {
    render(
      <ActionLink href="#linkedin" isPlaceholder>
        LinkedIn
      </ActionLink>,
    );
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    const stand = screen.getByText("LinkedIn");
    expect(stand).toHaveAttribute("aria-disabled", "true");
    expect(stand).not.toHaveAttribute("href");
  });
});
