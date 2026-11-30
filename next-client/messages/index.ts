import type { Locale } from "@/app/i18n/config";
import enCommon from "./en/common.json";
import enLanding from "./en/landing.json";
import deCommon from "./de/common.json";
import deLanding from "./de/landing.json";

// Each locale's messages, one file per surface. English is the source; a key
// missing in German fails app/i18n/messages.test.ts.
export type Messages = { common: typeof enCommon; landing: typeof enLanding };
export type Namespace = keyof Messages;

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

/** Every message for a locale (server use: metadata, structured data, tests). */
export function allMessages(locale: Locale): Messages {
  return { ...COMMON_MESSAGES[locale], landing: LANDING_MESSAGES[locale] };
}
