import { describe, expect, it } from "vitest";
import { basePath, browserLocale, chromeLocale, hasGermanTwin, localeFromPath, localizedPath } from "./config";

describe("i18n config", () => {
  it("reads the language from the path: German under /de only", () => {
    expect(localeFromPath("/de")).toBe("de");
    expect(localeFromPath("/de/terms")).toBe("de");
    expect(localeFromPath("/")).toBe("en");
    expect(localeFromPath("/documentation/deleting-notes")).toBe("en");
    expect(localeFromPath("/editor")).toBe("en");
    expect(localeFromPath(null)).toBe("en");
  });

  it("maps a page to its version in the other language", () => {
    expect(localizedPath("/", "de")).toBe("/de");
    expect(localizedPath("/terms", "de")).toBe("/de/terms");
    expect(localizedPath("/de/privacy-policy", "en")).toBe("/privacy-policy");
    expect(localizedPath("/de", "en")).toBe("/");
    expect(localizedPath("/de/terms", "de")).toBe("/de/terms");
  });

  it("leads to the German home page from a page with no German version", () => {
    expect(hasGermanTwin("/tools")).toBe(false);
    expect(localizedPath("/tools", "de")).toBe("/de");
    expect(localizedPath("/tools", "en")).toBe("/tools");
    expect(basePath("/de/terms")).toBe("/terms");
  });

  it("speaks the URL's language on pages with both versions, the saved pick elsewhere", () => {
    // Both versions exist: the URL decides, whatever was saved.
    expect(chromeLocale("/", "de")).toBe("en");
    expect(chromeLocale("/de/terms", "en")).toBe("de");
    // English-only pages follow the saved pick; nothing saved stays English.
    expect(chromeLocale("/documentation", "de")).toBe("de");
    expect(chromeLocale("/editor", "de")).toBe("de");
    expect(chromeLocale("/tools", "auto")).toBe("en");
    expect(chromeLocale("/tools", "en")).toBe("en");
  });

  it("guesses German for any de-* browser language and English otherwise", () => {
    expect(browserLocale(["de-AT", "en"])).toBe("de");
    expect(browserLocale(["en-US", "de-CH"])).toBe("de");
    expect(browserLocale(["DE"])).toBe("de");
    expect(browserLocale(["en-GB", "fr"])).toBe("en");
    expect(browserLocale(undefined)).toBe("en");
  });
});
