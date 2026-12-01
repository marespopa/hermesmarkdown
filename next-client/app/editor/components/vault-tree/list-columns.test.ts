import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createTranslator } from "next-intl";
import { APP_MESSAGES } from "@/messages";
import { formatModified, kindLabel } from "./list-columns";

const shell = (locale: "en" | "de") =>
  createTranslator({ locale, messages: APP_MESSAGES[locale], namespace: "shell" }) as never;

describe("list columns", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 10, 30, 15, 0));
  });
  afterEach(() => vi.useRealTimers());

  it("names today and yesterday in the app's language", () => {
    const today = new Date(2026, 10, 30, 9, 5).getTime();
    const yesterday = new Date(2026, 10, 29, 9, 5).getTime();
    expect(formatModified(today, shell("en"), "en")).toMatch(/^Today at /);
    expect(formatModified(today, shell("de"), "de")).toBe("Heute um 09:05");
    expect(formatModified(yesterday, shell("de"), "de")).toBe("Gestern um 09:05");
    expect(formatModified(undefined, shell("de"), "de")).toBe("--");
  });

  it("names file kinds in the app's language", () => {
    expect(kindLabel("plan.md", shell("en"))).toBe("Markdown");
    expect(kindLabel("photo.jpeg", shell("de"))).toBe("JPEG-Bild");
    expect(kindLabel("data.csv", shell("de"))).toBe("CSV-Datei");
    expect(kindLabel("README", shell("en"))).toBe("Document");
  });
});
