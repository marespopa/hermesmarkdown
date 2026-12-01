import React from "react";
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { renderWithIntl as render } from "@/app/i18n/intl.test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Provider, createStore } from "jotai";
import { atom_keyboardShortcutsOpen } from "@/app/atoms/ui-atoms";
import { setAppLanguageForTest } from "@/app/i18n/app-translator";
import KeyboardShortcutsOverlay from "./KeyboardShortcutsOverlay";

vi.mock("@/app/hooks/use-mobile-chrome", () => ({ default: () => false }));

function renderOpen(locale: "en" | "de" = "en") {
  const store = createStore();
  store.set(atom_keyboardShortcutsOpen, true);
  render(
    <Provider store={store}>
      <KeyboardShortcutsOverlay />
    </Provider>,
    { locale },
  );
}

describe("KeyboardShortcutsOverlay", () => {
  afterEach(() => {
    cleanup();
    setAppLanguageForTest("en");
  });

  // Opened outside /editor (e.g. Settings → General), no editor commands are registered.
  it("lists save, Show Files, and AI shortcuts without registered commands", () => {
    renderOpen();
    expect(screen.getByText("Save")).toBeTruthy();
    expect(screen.getByText("Show Files")).toBeTruthy();
    expect(screen.getByText("Ask AI (AI features on)")).toBeTruthy();
  });

  it("lists formatting shortcuts without registered commands", () => {
    renderOpen();
    fireEvent.click(screen.getByRole("tab", { name: "Formatting" }));
    expect(screen.getByText("Bold")).toBeTruthy();
    expect(screen.getByText("Inline code")).toBeTruthy();
  });

  it("speaks German: title, tabs, labels, page names and the words in key captions", () => {
    // In the app CustomProviders sets both; key captions read the module's language (appT).
    setAppLanguageForTest("de");
    renderOpen("de");
    expect(screen.getByRole("heading", { name: "Tastenkürzel" })).toBeTruthy();
    expect(screen.getByText("Speichern")).toBeTruthy();
    expect(screen.getByText("Aufgaben öffnen")).toBeTruthy();
    // jsdom isn't a Mac: key names in German.
    expect(screen.getByText("Strg+S")).toBeTruthy();
    fireEvent.click(screen.getByRole("tab", { name: "Tabellen" }));
    expect(screen.getByText("Pfeiltasten")).toBeTruthy();
    expect(screen.getByText("Rechtsklick")).toBeTruthy();
  });
});
