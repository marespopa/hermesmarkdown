import { afterEach, describe, expect, it, vi } from "vitest";
import { setAppLanguageForTest } from "@/app/i18n/app-translator";
import { formatShortcut, localizeKeys } from "./platform";

describe("shortcut captions", () => {
  afterEach(() => {
    setAppLanguageForTest("en");
    vi.unstubAllGlobals();
  });

  it("writes English key names off the Mac", () => {
    vi.stubGlobal("navigator", { platform: "Win32", userAgent: "" });
    expect(formatShortcut("p", { shift: true })).toBe("Ctrl+Shift+P");
    expect(localizeKeys("Shift+Tab")).toBe("Shift+Tab");
  });

  it("uses Strg and Umschalt in German", () => {
    vi.stubGlobal("navigator", { platform: "Win32", userAgent: "" });
    setAppLanguageForTest("de");
    expect(formatShortcut("p", { shift: true, alt: true })).toBe("Strg+Umschalt+Alt+P");
    expect(localizeKeys("Ctrl+Alt+N")).toBe("Strg+Alt+N");
    expect(localizeKeys("Tab / Shift+Tab")).toBe("Tab / Umschalt+Tab");
  });

  it("keeps the Mac's symbols in any language", () => {
    vi.stubGlobal("navigator", { platform: "MacIntel", userAgent: "" });
    setAppLanguageForTest("de");
    expect(formatShortcut("p", { shift: true })).toBe("⌘⇧P");
  });
});
