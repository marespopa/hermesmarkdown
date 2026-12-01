import { fireEvent, screen } from "@testing-library/react";
import { Provider, createStore } from "jotai";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { atom_locale } from "@/app/atoms/locale-atoms";
import { renderWithIntl } from "@/app/i18n/intl.test-utils";
import type { Locale } from "@/app/i18n/config";
import LanguageSwitcher from "./LanguageSwitcher";

const nav = vi.hoisted(() => ({ push: vi.fn(), pathname: "/terms" }));

vi.mock("next/navigation", () => ({
  usePathname: () => nav.pathname,
  useRouter: () => ({ push: nav.push }),
}));

function renderSwitcher(locale: Locale = "en") {
  const store = createStore();
  renderWithIntl(
    <Provider store={store}>
      <LanguageSwitcher />
    </Provider>,
    { locale },
  );
  return store;
}

describe("LanguageSwitcher", () => {
  beforeEach(() => {
    nav.push.mockClear();
    nav.pathname = "/terms";
    document.cookie = "locale=; Max-Age=0; Path=/";
  });

  it("names the current language and shows its code", () => {
    renderSwitcher();
    const trigger = screen.getByRole("button", { name: "Language: English" });
    expect(trigger).toHaveTextContent("EN");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("names it in German on a German page", () => {
    renderSwitcher("de");
    expect(screen.getByRole("button", { name: "Sprache: Deutsch" })).toHaveTextContent("DE");
  });

  it("opens a menu with each language named in itself, the current one checked", () => {
    renderSwitcher();
    fireEvent.click(screen.getByRole("button", { name: "Language: English" }));
    const english = screen.getByRole("menuitemradio", { name: "English" });
    const german = screen.getByRole("menuitemradio", { name: "Deutsch" });
    expect(english).toHaveAttribute("aria-checked", "true");
    expect(english).toHaveAttribute("lang", "en");
    expect(german).toHaveAttribute("aria-checked", "false");
    expect(german).toHaveAttribute("lang", "de");
    // Focus lands on the current language.
    expect(english).toHaveFocus();
  });

  it("moves with the arrow keys and closes on Escape, back on the button", () => {
    renderSwitcher();
    const trigger = screen.getByRole("button", { name: "Language: English" });
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    const menu = screen.getByRole("menu");
    fireEvent.keyDown(menu, { key: "ArrowDown" });
    expect(screen.getByRole("menuitemradio", { name: "Deutsch" })).toHaveFocus();
    fireEvent.keyDown(menu, { key: "ArrowDown" });
    expect(screen.getByRole("menuitemradio", { name: "English" })).toHaveFocus();
    fireEvent.keyDown(menu, { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it("saves the pick on the device and moves to the same page in that language", () => {
    const store = renderSwitcher();
    fireEvent.click(screen.getByRole("button", { name: "Language: English" }));
    fireEvent.click(screen.getByRole("menuitemradio", { name: "Deutsch" }));
    expect(store.get(atom_locale)).toBe("de");
    expect(document.cookie).toContain("locale=de");
    expect(nav.push).toHaveBeenCalledWith("/de/terms", { scroll: false });
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("stays on an English-only page, saving the pick for its header and footer", () => {
    nav.pathname = "/documentation";
    const store = renderSwitcher();
    fireEvent.click(screen.getByRole("button", { name: "Language: English" }));
    fireEvent.click(screen.getByRole("menuitemradio", { name: "Deutsch" }));
    expect(store.get(atom_locale)).toBe("de");
    expect(nav.push).not.toHaveBeenCalled();
  });

  it("saves but stays put when the current language is picked", () => {
    const store = renderSwitcher();
    fireEvent.click(screen.getByRole("button", { name: "Language: English" }));
    fireEvent.click(screen.getByRole("menuitemradio", { name: "English" }));
    expect(store.get(atom_locale)).toBe("en");
    expect(nav.push).not.toHaveBeenCalled();
  });

  it("closes when pressing outside it", () => {
    renderSwitcher();
    fireEvent.click(screen.getByRole("button", { name: "Language: English" }));
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole("menu")).toBeNull();
  });
});
