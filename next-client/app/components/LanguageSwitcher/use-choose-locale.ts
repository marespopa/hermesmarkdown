"use client";

import { useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { useSetAtom } from "jotai";
import { atom_locale, setLocaleCookie } from "@/app/atoms/locale-atoms";
import { hasGermanTwin, localizedPath, type Locale } from "@/app/i18n/config";

/**
 * Picking a language, wherever it's offered (the site's switcher, Settings →
 * Language, the palette's Language commands): saves it on this device
 * (localStorage and a first-party cookie). A page with both versions moves to
 * the other one, keeping the scroll position; an English-only page and the
 * app stay put, and their words switch in place.
 */
export function useChooseLocale() {
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const setChoice = useSetAtom(atom_locale);
  return useCallback(
    (next: Locale) => {
      setChoice(next);
      setLocaleCookie(next);
      const path = pathname ?? "/";
      if (next !== locale && hasGermanTwin(path)) router.push(localizedPath(path, next), { scroll: false });
    },
    [locale, pathname, router, setChoice],
  );
}
