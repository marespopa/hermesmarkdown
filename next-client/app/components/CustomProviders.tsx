"use client";

import { Provider as JotaiProvider, getDefaultStore, useAtomValue } from "jotai";
import React, { useEffect } from "react";
import { usePathname } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import ThemeProvider from "./ThemeProvider";
import { atom_locale } from "@/app/atoms/locale-atoms";
import { chromeLocale, localeFromPath } from "@/app/i18n/config";
import { COMMON_MESSAGES } from "@/messages";

type Props = {
  children: React.ReactNode;
};

const CustomProviders = ({ children }: Props) => {
  // The site's shared copy (header, footer, switcher): in the URL's language
  // on a page that has both, in the saved pick on an English-only page (docs,
  // tools). A page with more copy (the home page) nests its own provider with
  // those messages added. The editor's own UI stays English for now.
  const pathname = usePathname();
  const saved = useAtomValue(atom_locale, { store: getDefaultStore() });
  const locale = chromeLocale(pathname, saved);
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
      <NextIntlClientProvider locale={locale} messages={COMMON_MESSAGES[locale]}>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </NextIntlClientProvider>
    </JotaiProvider>
  );
};

export default CustomProviders;
