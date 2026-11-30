import React from "react";
import { vi } from "vitest";
import { renderWithIntl } from "@/app/i18n/intl.test-utils";
import Footer from "./Footer.component";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push: vi.fn() }),
}));

describe("Footer", () => {
  it("links to the tools hub and every tool", () => {
    const { getByRole } = renderWithIntl(<Footer />);
    expect(getByRole("link", { name: "Free Tools" })).toHaveAttribute("href", "/tools");
    expect(getByRole("link", { name: "AI Tokenizer" })).toHaveAttribute("href", "/tools/tokenizer");
  });

  it("links to the alternatives and guides, from their data", () => {
    const { getByRole } = renderWithIntl(<Footer />);
    expect(getByRole("link", { name: "All alternatives" })).toHaveAttribute("href", "/alternatives");
    expect(getByRole("link", { name: "vs Obsidian" })).toHaveAttribute("href", "/alternatives/obsidian-web-editor");
    expect(getByRole("link", { name: "All guides" })).toHaveAttribute("href", "/guides");
  });

  it("should render the component", () => {
    const { getByTestId } = renderWithIntl(<Footer />);
    expect(getByTestId("GlobalFooter")).toBeInTheDocument();
  });

  it("speaks German on a German page and links the German legal pages", () => {
    const { getByRole } = renderWithIntl(<Footer />, { locale: "de" });
    expect(getByRole("link", { name: "Datenschutz" })).toHaveAttribute("href", "/de/privacy-policy");
    expect(getByRole("link", { name: "Nutzungsbedingungen" })).toHaveAttribute("href", "/de/terms");
    // Pages with no German version keep their English address.
    expect(getByRole("link", { name: "Kostenlose Tools" })).toHaveAttribute("href", "/tools");
    expect(getByRole("button", { name: "Sprache: Deutsch" })).toBeInTheDocument();
  });
});
