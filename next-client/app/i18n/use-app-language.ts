"use client";

import { useLocale } from "next-intl";
import type { Locale } from "./config";

/**
 * Subscribes a component to the app's language. A component whose words come
 * from plain helpers (`appT`) rather than `useTranslations` calls it, so it
 * draws again when the language changes.
 */
export function useAppLanguage(): Locale {
  return useLocale() as Locale;
}
