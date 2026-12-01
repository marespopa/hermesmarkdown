import { atomWithChoiceStorage, normalizeChoice } from "./choice-storage";
import type { Locale } from "@/app/i18n/config";

/** "auto" until the reader picks a language; then their pick wins over the browser's. */
export type LocaleChoice = Locale | "auto";
export const LOCALE_CHOICES: readonly LocaleChoice[] = ["auto", "en", "de"];

// The reader's language pick, kept on this device only (localStorage). The
// switcher also mirrors it to a first-party cookie (setLocaleCookie) so the
// app can read it on its first open. Read on init, so the header and footer
// (client-only, drawn after mount) come up in it with no English frame first.
export const atom_locale = atomWithChoiceStorage<LocaleChoice>("locale", LOCALE_CHOICES, "auto", { getOnInit: true });

/** The saved pick, read straight from storage (the atom only reads it after mount). */
export function readLocaleChoice(): LocaleChoice {
  try {
    const stored = localStorage.getItem("locale");
    return normalizeChoice(stored ? JSON.parse(stored) : null, LOCALE_CHOICES, "auto");
  } catch {
    return "auto";
  }
}

export const LOCALE_COOKIE = "locale";

/** Saves the pick in a year-long, first-party cookie. It holds only the language code. */
export function setLocaleCookie(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; Path=/; Max-Age=31536000; SameSite=Lax`;
}
