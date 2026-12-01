import React from "react";
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { createStore, Provider } from "jotai";
import { atom_sidebarCollapsed } from "@/app/atoms/ui-atoms";
import { renderWithIntl } from "@/app/i18n/intl.test-utils";
import SidebarSection from "./SidebarSection";

function renderSection(locale: "en" | "de", store = createStore()) {
  renderWithIntl(
    <Provider store={store}>
      <SidebarSection title={locale === "de" ? "Dateien" : "Files"} storageKey="Files">
        <p>rows</p>
      </SidebarSection>
    </Provider>,
    { locale },
  );
  return store;
}

describe("SidebarSection", () => {
  afterEach(cleanup);

  it("keeps its folded state under the same key in every language", () => {
    const store = createStore();
    store.set(atom_sidebarCollapsed, { Files: true });
    renderSection("de", store);
    expect(screen.queryByText("rows")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Dateien" }));
    expect(screen.getByText("rows")).toBeInTheDocument();
    expect(store.get(atom_sidebarCollapsed)).toEqual({ Files: false });
  });
});
