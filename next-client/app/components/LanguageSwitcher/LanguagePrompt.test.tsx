import { describe, expect, it } from "vitest";
import { shouldOfferGerman } from "./LanguagePrompt";

describe("shouldOfferGerman", () => {
  it("offers German to a German browser with nothing picked yet", () => {
    expect(shouldOfferGerman("auto", ["de-DE", "en"])).toBe(true);
    expect(shouldOfferGerman("auto", ["de-CH"])).toBe(true);
  });

  it("never offers it to other browsers that picked nothing", () => {
    expect(shouldOfferGerman("auto", ["en-US", "fr"])).toBe(false);
    expect(shouldOfferGerman("auto", undefined)).toBe(false);
  });

  it("follows the reader's pick over the browser's language", () => {
    expect(shouldOfferGerman("en", ["de-DE"])).toBe(false);
    expect(shouldOfferGerman("de", ["en-US"])).toBe(true);
  });
});
