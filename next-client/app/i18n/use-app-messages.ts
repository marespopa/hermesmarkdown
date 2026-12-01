"use client";

import { useEffect, useReducer } from "react";
import { EN_APP_MESSAGES, loadAppMessages, type AppMessages } from "@/messages";
import type { Locale } from "./config";

// The app's copy per language, kept for the session once loaded. English
// ships with the app; another language is fetched the first time it's needed.
const loaded: Partial<Record<Locale, AppMessages>> = { en: EN_APP_MESSAGES };
const pending = new Map<Locale, Promise<unknown>>();

/**
 * The app's messages in `locale`, or null while they load (a few ms, then
 * cached). If they can't be fetched (offline before the chunk was cached),
 * the app falls back to English rather than waiting forever.
 */
export function useAppMessages(locale: Locale): AppMessages | null {
  const [, rerender] = useReducer((n: number) => n + 1, 0);
  useEffect(() => {
    if (loaded[locale]) return;
    let live = true;
    let request = pending.get(locale);
    if (!request) {
      request = loadAppMessages(locale).then(
        (messages) => {
          loaded[locale] = messages;
        },
        () => {
          loaded[locale] = EN_APP_MESSAGES;
        },
      );
      pending.set(locale, request);
    }
    void request.then(() => {
      if (live) rerender();
    });
    return () => {
      live = false;
    };
  }, [locale]);
  return loaded[locale] ?? null;
}
