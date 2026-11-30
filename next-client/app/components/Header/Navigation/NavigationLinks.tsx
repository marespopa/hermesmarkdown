"use client";

import React from "react";
import NavigationLink from "./NavigationLink";
import { useAtom } from "jotai";
import { atom_theme } from "@/app/atoms/atoms";
import Button from "@/app/components/Button";
import { FaSun, FaMoon } from "react-icons/fa";
import { HiOutlineDesktopComputer } from "react-icons/hi";
import { useLocale, useTranslations } from "next-intl";
import { getNextTheme } from "@/app/utils/theme";
import LanguageSwitcher from "@/app/components/LanguageSwitcher/LanguageSwitcher";
import { localizedPath, type Locale } from "@/app/i18n/config";

export default function NavigationLinks() {
  const [theme, setTheme] = useAtom(atom_theme);
  const t = useTranslations("common");
  const locale = useLocale() as Locale;
  const themeLabel = t("theme.label", { mode: t(`theme.${theme}`) });

  return (
    <nav className="ml-auto" data-testid="navigation">
      <ul className="flex flex-col md:flex-row space-x-4 gap-8 items-center">
        <li>
          <NavigationLink label={t("nav.home")} href={localizedPath("/", locale)} />
        </li>
        <li>
          <NavigationLink label={t("nav.documentation")} href="/documentation" />
        </li>
        <li>
          <NavigationLink label={t("nav.tools")} href="/tools" />
        </li>
        <li>
          <NavigationLink label={t("nav.contact")} href="/contact" />
        </li>
        <li>
          <LanguageSwitcher />
        </li>
        <li>
          <Button
            variant="icon"
            onClick={() => setTheme(getNextTheme(theme))}
            aria-label={themeLabel}
            title={themeLabel}
            data-testid="theme-toggle"
            suppressHydrationWarning
          >
            {theme === "system" ? (
              <HiOutlineDesktopComputer className="w-5 h-5" />
            ) : theme === "light" ? (
              <FaSun className="w-5 h-5" />
            ) : (
              <FaMoon className="w-5 h-5" />
            )}
          </Button>
        </li>
      </ul>
    </nav>
  );
}
