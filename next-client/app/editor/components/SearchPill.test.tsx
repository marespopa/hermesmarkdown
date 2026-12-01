import { fireEvent, screen } from "@testing-library/react";
import { renderWithIntl as render } from "@/app/i18n/intl.test-utils";
import { describe, expect, it, vi } from "vitest";
import "@testing-library/jest-dom";
import SearchPill from "./SearchPill";

const palette = vi.hoisted(() => ({ value: null as null | { open: () => void; isOpen: boolean } }));

vi.mock("@/app/components/CommandPalette/CommandPaletteContext", () => ({
  useOptionalCommandPalette: () => palette.value,
}));

describe("SearchPill", () => {
  it("opens the command palette", () => {
    const open = vi.fn();
    palette.value = { open, isOpen: false };
    render(<SearchPill />);
    fireEvent.click(screen.getByRole("button", { name: "Search or create a file…" }));
    expect(open).toHaveBeenCalledOnce();
  });

  it("renders nothing outside the palette's provider", () => {
    palette.value = null;
    const { container } = render(<SearchPill />);
    expect(container).toBeEmptyDOMElement();
  });
});
