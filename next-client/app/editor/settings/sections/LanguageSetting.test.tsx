import React from "react";
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Provider, createStore } from "jotai";
import { atom_locale } from "@/app/atoms/locale-atoms";
import { renderWithIntl } from "@/app/i18n/intl.test-utils";
import LanguageSetting from "./LanguageSetting";

const push = vi.fn();
vi.mock("next/navigation", () => ({
  usePathname: () => "/editor/settings",
  useRouter: () => ({ push }),
}));

function renderSetting(locale: "en" | "de" = "en") {
  const store = createStore();
  renderWithIntl(
    <Provider store={store}>
      <LanguageSetting />
    </Provider>,
    { locale },
  );
  return store;
}

describe("LanguageSetting", () => {
  beforeEach(() => push.mockClear());
  afterEach(cleanup);

  it("shows the current language, each option named in itself", () => {
    renderSetting("de");
    const select = screen.getByRole("combobox", { name: "Sprache" }) as HTMLSelectElement;
    expect(select.value).toBe("de");
    expect(screen.getByRole("option", { name: "English" })).toHaveAttribute("lang", "en");
    expect(screen.getByRole("option", { name: "Deutsch" })).toHaveAttribute("lang", "de");
  });

  it("saves the pick on this device and stays in the app", () => {
    const store = renderSetting("en");
    fireEvent.change(screen.getByRole("combobox", { name: "Language" }), { target: { value: "de" } });
    expect(store.get(atom_locale)).toBe("de");
    expect(document.cookie).toContain("locale=de");
    expect(push).not.toHaveBeenCalled();
  });
});
