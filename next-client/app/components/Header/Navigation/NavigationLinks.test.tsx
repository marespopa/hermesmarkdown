import { fireEvent, screen } from "@testing-library/react";
import { Provider, createStore } from "jotai";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { atom_theme } from "@/app/atoms/atoms";
import { renderWithIntl } from "@/app/i18n/intl.test-utils";
import NavigationLinks from "./NavigationLinks";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push: vi.fn() }),
}));

describe("NavigationLinks", () => {
  it("links to the free tools", () => {
    renderWithIntl(
      <Provider store={createStore()}>
        <NavigationLinks />
      </Provider>,
    );
    expect(screen.getByRole("link", { name: "Tools" })).toHaveAttribute("href", "/tools");
  });

  it("offers the language switcher", () => {
    renderWithIntl(
      <Provider store={createStore()}>
        <NavigationLinks />
      </Provider>,
    );
    expect(screen.getByRole("button", { name: "Language: English" })).toBeInTheDocument();
  });

  it("speaks German on a German page, with Home leading to the German home page", () => {
    renderWithIntl(
      <Provider store={createStore()}>
        <NavigationLinks />
      </Provider>,
      { locale: "de" },
    );
    expect(screen.getByRole("link", { name: "Start" })).toHaveAttribute("href", "/de");
    expect(screen.getByRole("link", { name: "Kontakt" })).toHaveAttribute("href", "/contact");
  });
});

describe("NavigationLinks theme control", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("cycles through system, light, dark, and back to system", () => {
    const store = createStore();
    store.set(atom_theme, "system");

    renderWithIntl(
      <Provider store={store}>
        <NavigationLinks />
      </Provider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Theme: System" }));
    expect(screen.getByRole("button", { name: "Theme: Light" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Theme: Light" }));
    expect(screen.getByRole("button", { name: "Theme: Dark" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Theme: Dark" }));
    expect(screen.getByRole("button", { name: "Theme: System" })).toBeInTheDocument();
  });
});
