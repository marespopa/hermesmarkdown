import { describe, expect, it } from "vitest";
import { allMessages } from "@/messages";
import { LOCALES } from "./config";

// Every leaf of a message tree, by dotted path (array items by index).
function leaves(tree: unknown, prefix = ""): Map<string, string> {
  const out = new Map<string, string>();
  if (typeof tree === "string") {
    out.set(prefix, tree);
    return out;
  }
  for (const [key, value] of Object.entries(tree as Record<string, unknown>)) {
    for (const [path, text] of leaves(value, prefix ? `${prefix}.${key}` : key)) out.set(path, text);
  }
  return out;
}

// The ICU arguments and rich-text tags a message uses: {name}, <link>.
function placeholders(message: string): string[] {
  const args = [...message.matchAll(/\{\s*(\w+)/g)].map((m) => `{${m[1]}}`);
  const tags = [...message.matchAll(/<(\w+)>/g)].map((m) => `<${m[1]}>`);
  return [...args, ...tags].sort();
}

const english = leaves(allMessages("en"));

describe("messages", () => {
  for (const locale of LOCALES.filter((l) => l !== "en")) {
    const translated = leaves(allMessages(locale));

    it(`${locale} has every English key and no others`, () => {
      expect([...translated.keys()].sort()).toEqual([...english.keys()].sort());
    });

    it(`${locale} keeps each message's placeholders and tags`, () => {
      for (const [path, text] of english) {
        expect({ path, placeholders: placeholders(translated.get(path) ?? "") }).toEqual({ path, placeholders: placeholders(text) });
      }
    });

    it(`${locale} has no empty messages`, () => {
      for (const [path, text] of translated) expect({ path, empty: !text.trim() }).toEqual({ path, empty: false });
    });
  }
});
