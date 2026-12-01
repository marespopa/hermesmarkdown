import React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, screen } from "@testing-library/react";
import { renderWithIntl as render } from "@/app/i18n/intl.test-utils";
import "@testing-library/jest-dom";
import { LinkPill } from "./LinkPill";

function renderPill(type: "url" | "file" | "wiki") {
  const handlers = { onOpen: vi.fn(), onSave: vi.fn(), onDismiss: vi.fn() };
  render(
    <LinkPill
      url={type === "url" ? "https://example.com" : type === "file" ? "./plans/roadmap.md" : "Project Notes"}
      label={type === "wiki" ? "" : "the guide"}
      pos={{ top: 0, left: 0 }}
      type={type}
      {...handlers}
    />,
  );
  return handlers;
}

describe("LinkPill", () => {
  it("edits a URL link's text and target in a dialog", () => {
    const { onSave } = renderPill("url");
    fireEvent.click(screen.getByTitle("Edit link"));
    fireEvent.change(screen.getByLabelText("Text"), { target: { value: "The Guide" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onSave).toHaveBeenCalledWith("The Guide", "https://example.com");
  });

  it("edits a file link like a URL link and opens it as a note", () => {
    const { onOpen } = renderPill("file");
    expect(screen.getByTitle("Edit link")).toBeInTheDocument();
    fireEvent.click(screen.getByTitle(/Open file/));
    expect(onOpen).toHaveBeenCalled();
  });

  it("offers only Open on a wikilink, whose text is edited in place", () => {
    const { onOpen } = renderPill("wiki");
    expect(screen.queryByTitle("Edit link")).not.toBeInTheDocument();
    fireEvent.click(screen.getByTitle(/Open file/));
    expect(onOpen).toHaveBeenCalled();
  });
});
