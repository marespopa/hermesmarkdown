import { createTranslator } from "next-intl";
import { COMMON_MESSAGES, EN_APP_MESSAGES } from "@/messages";

// The app's English words, whatever language it shows: a translated palette
// command also matches its English name, so a reader can search in either.

/** English `common` messages (theme names and the like). */
export const englishCommon = createTranslator({ locale: "en", messages: COMMON_MESSAGES.en, namespace: "common" });

/** English `palette` messages. */
export const englishPalette = createTranslator({ locale: "en", messages: EN_APP_MESSAGES, namespace: "palette" });

/** English `shell` messages (the editor's frame: sidebar, files, vaults). */
export const englishShell = createTranslator({ locale: "en", messages: EN_APP_MESSAGES, namespace: "shell" });

/** English `editor` messages (the editor surface: its dialogs, menus and commands). */
export const englishEditor = createTranslator({ locale: "en", messages: EN_APP_MESSAGES, namespace: "editor" });

/** English words of the token cost table, which the English-only tools pages share with the app. */
export const englishTokenTable = createTranslator({ locale: "en", messages: EN_APP_MESSAGES, namespace: "editor.tokens.table" });

/** English `settings` messages. */
export const englishSettings = createTranslator({ locale: "en", messages: EN_APP_MESSAGES, namespace: "settings" });

/**
 * A command's search keywords in a translated app: its own keywords plus its
 * English label, when that differs from the label shown.
 */
export function withEnglishLabel(keywords: string, label: string, englishLabel: string): string {
  return label === englishLabel ? keywords : `${keywords} ${englishLabel}`;
}
