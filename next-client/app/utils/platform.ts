import { appLocale } from "@/app/i18n/app-translator";

// Shortcut-hint formatting respects the real platform — Mac gets symbol
// glyphs (⌘⇧), Windows/Linux get textual "Ctrl+Shift" — rather than always
// showing Mac symbols. Off the Mac, key names follow the app's language, as
// the keyboard prints them: "Strg+Umschalt+P" in German.
export function isMacPlatform(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);
}

// Key names that differ from English, per language.
const KEY_NAMES: Partial<Record<string, Record<"Ctrl" | "Shift", string>>> = {
  de: { Ctrl: "Strg", Shift: "Umschalt" },
};

/** A shortcut caption written in English key names ("Ctrl+Alt+N", "Shift+Tab") with the app language's names. */
export function localizeKeys(text: string): string {
  const names = KEY_NAMES[appLocale()];
  return names ? text.replace(/\b(Ctrl|Shift)\b/g, (key) => names[key as "Ctrl" | "Shift"]) : text;
}

export function formatShortcut(letter: string, opts: { shift?: boolean; alt?: boolean } = {}): string {
  if (isMacPlatform()) {
    return `⌘${opts.shift ? "⇧" : ""}${opts.alt ? "⌥" : ""}${letter.toUpperCase()}`;
  }
  return localizeKeys(`Ctrl+${opts.shift ? "Shift+" : ""}${opts.alt ? "Alt+" : ""}${letter.toUpperCase()}`);
}
