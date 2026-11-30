import { describe, expect, it } from "vitest";
import { ALTERNATIVES } from "./alternatives/content";
import { GUIDES } from "./guides/content";
import { allArticles } from "./documentation/content/lookup";
import sitemap, { buildSitemap } from "./sitemap";

describe("sitemap", () => {
  it("lists the tools hub and each tool once", () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toContain("https://hermesmarkdown.com/tools");
    expect(urls).toContain("https://hermesmarkdown.com/tools/tokenizer");
    expect(urls).toContain("https://hermesmarkdown.com/tools/markdown-table-generator");
    expect(urls).toContain("https://hermesmarkdown.com/tools/mermaid-in-markdown");
    expect(urls).toContain("https://hermesmarkdown.com/tools/markdown-cleaner");
    for (const slug of ["word-to-markdown", "google-docs-to-markdown", "csv-to-markdown-table", "markdown-to-pdf"]) {
      expect(urls).toContain(`https://hermesmarkdown.com/tools/${slug}`);
    }
    expect(new Set(urls).size).toBe(urls.length);
  });

  it("lists every documentation article once", () => {
    const urls = sitemap().map((entry) => entry.url);
    for (const { item } of allArticles()) {
      expect(urls.filter((url) => url === `https://hermesmarkdown.com/documentation/${item.id}`)).toHaveLength(1);
    }
  });

  it("lists both hubs and every alternative and guide once", () => {
    const urls = sitemap().map((entry) => entry.url);
    const expected = [
      "https://hermesmarkdown.com/alternatives",
      "https://hermesmarkdown.com/guides",
      ...ALTERNATIVES.map((entry) => `https://hermesmarkdown.com/alternatives/${entry.slug}`),
      ...GUIDES.map((entry) => `https://hermesmarkdown.com/guides/${entry.slug}`),
    ];
    for (const url of expected) expect(urls.filter((candidate) => candidate === url)).toHaveLength(1);
  });

  it("has no trailing slash on any path", () => {
    const urls = sitemap().map((entry) => entry.url);
    for (const url of urls) expect(url.endsWith("/")).toBe(false);
  });

  it("leaves the German pages out until they are published", () => {
    const urls = buildSitemap(false).map((entry) => entry.url);
    expect(urls.some((url) => /\.com\/de(\/|$)/.test(url))).toBe(false);
    expect(buildSitemap(false).every((entry) => !entry.alternates)).toBe(true);
  });

  it("lists each German page beside its English one once published, linked both ways", () => {
    const entries = buildSitemap(true);
    const urls = entries.map((entry) => entry.url);
    for (const [en, de] of [
      ["https://hermesmarkdown.com", "https://hermesmarkdown.com/de"],
      ["https://hermesmarkdown.com/privacy-policy", "https://hermesmarkdown.com/de/privacy-policy"],
      ["https://hermesmarkdown.com/terms", "https://hermesmarkdown.com/de/terms"],
    ]) {
      expect(urls.filter((url) => url === de)).toHaveLength(1);
      for (const url of [en, de]) {
        expect(entries.find((entry) => entry.url === url)?.alternates?.languages).toEqual({ en, de });
      }
    }
    expect(new Set(urls).size).toBe(urls.length);
    expect(entries.find((entry) => entry.url === "https://hermesmarkdown.com/tools")?.alternates).toBeUndefined();
  });
});
