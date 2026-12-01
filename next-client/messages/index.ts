import type { Locale } from "@/app/i18n/config";
import enAi from "./en/ai.json";
import enCommon from "./en/common.json";
import enLanding from "./en/landing.json";
import enEditor from "./en/editor.json";
import enFiles from "./en/files.json";
import enPages from "./en/pages.json";
import enPalette from "./en/palette.json";
import enSettings from "./en/settings.json";
import enShell from "./en/shell.json";
import deAi from "./de/ai.json";
import deCommon from "./de/common.json";
import deLanding from "./de/landing.json";
import deEditor from "./de/editor.json";
import deFiles from "./de/files.json";
import dePages from "./de/pages.json";
import dePalette from "./de/palette.json";
import deSettings from "./de/settings.json";
import deShell from "./de/shell.json";

// Each locale's messages, one file per surface. English is the source; a key
// missing in German fails app/i18n/messages.test.ts.
export type Messages = { common: typeof enCommon; landing: typeof enLanding } & AppMessages;
export type Namespace = keyof Messages;

/** The app's own surfaces (/editor), on top of `common`. */
export type AppMessages = { ai: typeof enAi; editor: typeof enEditor; files: typeof enFiles; pages: typeof enPages; palette: typeof enPalette; settings: typeof enSettings; shell: typeof enShell };

/** The header, footer and switcher: small, so both languages ship with the shared layout. */
export const COMMON_MESSAGES: Record<Locale, Pick<Messages, "common">> = {
  en: { common: enCommon },
  de: { common: deCommon },
};

/** The home page's copy. Imported by server components only, so a page ships just its own language. */
export const LANDING_MESSAGES: Record<Locale, typeof enLanding> = {
  en: enLanding,
  de: deLanding,
};

/**
 * The app's copy in each language, for server use and tests. The app itself
 * ships English only and loads another language when it is picked
 * (`loadAppMessages`, app/i18n/AppIntlProvider.tsx).
 */
export const APP_MESSAGES: Record<Locale, AppMessages> = {
  en: { ai: enAi, editor: enEditor, files: enFiles, pages: enPages, palette: enPalette, settings: enSettings, shell: enShell },
  de: { ai: deAi, editor: deEditor, files: deFiles, pages: dePages, palette: dePalette, settings: deSettings, shell: deShell },
};

/** The app's English copy, shipped with the app so it never waits for it. */
export const EN_APP_MESSAGES: AppMessages = { ai: enAi, editor: enEditor, files: enFiles, pages: enPages, palette: enPalette, settings: enSettings, shell: enShell };

/** The app's copy in `locale`, as its own chunk: only a reader who picks German downloads German. */
export async function loadAppMessages(locale: Locale): Promise<AppMessages> {
  if (locale === "de") {
    const [ai, editor, files, pages, palette, settings, shell] = await Promise.all([
      import("./de/ai.json"),
      import("./de/editor.json"),
      import("./de/files.json"),
      import("./de/pages.json"),
      import("./de/palette.json"),
      import("./de/settings.json"),
      import("./de/shell.json"),
    ]);
    return { ai: ai.default, editor: editor.default, files: files.default, pages: pages.default, palette: palette.default, settings: settings.default, shell: shell.default };
  }
  return EN_APP_MESSAGES;
}

/** Every message for a locale (server use: metadata, structured data, tests). */
export function allMessages(locale: Locale): Messages {
  return { ...COMMON_MESSAGES[locale], landing: LANDING_MESSAGES[locale], ...APP_MESSAGES[locale] };
}
