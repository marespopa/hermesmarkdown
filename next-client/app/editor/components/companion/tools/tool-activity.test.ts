import { afterEach, describe, expect, it } from "vitest";
import { setAppLanguageForTest } from "@/app/i18n/app-translator";
import { toolActivity } from "../../ai-chat/chat-tool-runners";
import { activityDetail, companionToolActivity } from "./read-tools";

describe("tool activity lines", () => {
  afterEach(() => setAppLanguageForTest("en"));

  it("reads in English by default, details included", () => {
    expect(companionToolActivity("list_folder", {})).toBe("Listed the vault");
    expect(companionToolActivity("move", { paths: ["a.md", "b.md"], folder: "Archive" })).toBe("Moved 2 items to Archive");
    expect(companionToolActivity("edit_file", { path: "Roadmap.md" }, "2 edits")).toBe("Edited Roadmap.md · 2 edits");
    expect(toolActivity("list_open_tasks", { view: "overdue", tag: "#release" })).toBe("Looked at overdue tasks tagged #release");
  });

  it("speaks German once the app does, details too", () => {
    setAppLanguageForTest("de");
    expect(companionToolActivity("trash", { paths: ["Old.md"] }, "kept")).toBe("Old.md in den Papierkorb verschoben · behalten");
    expect(companionToolActivity("search_files", { query: "Launch" }, "3 found")).toBe("Dateien nach „Launch“ durchsucht · 3 gefunden");
    expect(companionToolActivity("move", { paths: ["a.md", "b.md"] })).toBe("2 Einträge in den Vault verschoben");
    expect(activityDetail("1 edit")).toBe("1 Änderung");
    // A detail it doesn't know stays as the tool wrote it.
    expect(activityDetail("+3 lines")).toBe("+3 lines");
  });
});
