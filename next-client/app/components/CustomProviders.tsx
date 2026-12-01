"use client";

import { Provider as JotaiProvider, getDefaultStore, useAtomValue } from "jotai";
import React, { useEffect, useMemo, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import ThemeProvider from "./ThemeProvider";
import { atom_locale } from "@/app/atoms/locale-atoms";
import { chromeLocale, localeFromPath } from "@/app/i18n/config";
import { setAppLanguage } from "@/app/i18n/app-translator";
import { useAppMessages } from "@/app/i18n/use-app-messages";
import { COMMON_MESSAGES, EN_APP_MESSAGES } from "@/messages";

const noSubscribe = () => () => {};

// False while the server render is being hydrated, true from then on (and at
// once for anything mounted later).
function useHydrated() {
  return useSyncExternalStore(noSubscribe, () => true, () => false);
}

type Props = {
  children: React.ReactNode;
};

const CustomProviders = ({ children }: Props) => {
  // The site's shared copy (header, footer, switcher): in the URL's language
  // on a page that has both, in the saved pick on an English-only page (docs,
  // tools) and in the app. A page with more copy (the home page) nests its
  // own provider with those messages added.
  const pathname = usePathname();
  const saved = useAtomValue(atom_locale, { store: getDefaultStore() });
  // The server knows no saved pick, so hydration uses none ("auto"), as the
  // server did; the pick applies right after. The client-only header and
  // footer mount after that, so they come up in it with no English frame.
  const hydrated = useHydrated();
  const locale = chromeLocale(pathname, hydrated ? saved : "auto");
  // The app's copy (settings and their palette commands, global as the
  // palette is): English ships with the layout, another language is fetched
  // once it's in use, so a German reader has it before opening /editor. Until
  // it arrives the app's words stay English.
  const appMessages = useAppMessages(locale) ?? EN_APP_MESSAGES;
  const messages = useMemo(() => ({ ...COMMON_MESSAGES[locale], ...appMessages }), [locale, appMessages]);
  // Code outside React (plain modules' toasts, CodeMirror's widgets) reads
  // the same words; set here, before the children render with them.
  setAppLanguage(locale, messages);
  // <html lang> names the page's content, so it follows the URL only; it
  // tracks client-side moves between / and /de (the pre-paint script in
  // app/layout.tsx sets it on a first load).
  const pageLocale = localeFromPath(pathname);
  useEffect(() => {
    document.documentElement.lang = pageLocale;
  }, [pageLocale]);
  return (
    // Explicitly use jotai's default store. Without this, <Provider> creates
    // its own isolated store, so writes from plain-module code (e.g.
    // app/services/ai-status.ts, which uses getDefaultStore()) never reach
    // components rendered here.
    <JotaiProvider store={getDefaultStore()}>
      <NextIntlClientProvider locale={locale} messages={messages}>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </NextIntlClientProvider>
    </JotaiProvider>
  );
};

export default CustomProviders;
