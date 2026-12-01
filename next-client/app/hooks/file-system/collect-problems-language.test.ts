import { afterEach, describe, expect, it, vi } from "vitest";
import { setAppLanguageForTest } from "@/app/i18n/app-translator";
import { reportCollectProblems } from "./vault-index";

const toastError = vi.hoisted(() => vi.fn());
vi.mock("react-hot-toast", () => ({ default: { error: toastError } }));

// Plain modules raise their toasts in the app's language (appT).
describe("reportCollectProblems", () => {
  afterEach(() => {
    setAppLanguageForTest("en");
    toastError.mockClear();
  });

  it("counts unreadable folders in English", () => {
    reportCollectProblems(false, 1);
    expect(toastError).toHaveBeenCalledWith(
      "Could not read 1 subfolder. Grant full folder access and re-open the vault.",
      expect.objectContaining({ id: "subdir-access-error" }),
    );
  });

  it("speaks German once the app does", () => {
    setAppLanguageForTest("de");
    reportCollectProblems(true, 2);
    expect(toastError).toHaveBeenCalledWith(expect.stringMatching(/^Das Einlesen dauert/), expect.anything());
    expect(toastError).toHaveBeenCalledWith(
      "2 Unterordner konnten nicht gelesen werden. Erlaube vollen Ordnerzugriff und öffne den Vault erneut.",
      expect.objectContaining({ id: "subdir-access-error" }),
    );
  });
});
