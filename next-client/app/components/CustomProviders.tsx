"use client";

import { Provider as JotaiProvider, getDefaultStore } from "jotai";
import React, { useEffect } from "react";
import { usePathname } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import ThemeProvider from "./ThemeProvider";
import { localeFromPath } from "@/app/i18n/config";
import { COMMON_MESSAGES } from "@/messages";

type Props = {
  children: React.ReactNode;
};

const CustomProviders = ({ children }: Props) => {
  // The site's shared copy (header, footer, switcher) in the page's language,
  // read from its URL. A page with more copy (the home page) nests its own
  // provider with those messages added. The editor stays English for now.
  const locale = localeFromPath(usePathname());
  // <html lang> follows client-side moves between / and /de; the pre-paint
  // script in app/layout.tsx sets it on a first load.
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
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
