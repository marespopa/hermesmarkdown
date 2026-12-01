"use client";

import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { useChooseLocale } from "@/app/components/LanguageSwitcher/use-choose-locale";
import { LOCALES, LOCALE_NAMES, isLocale, type Locale } from "@/app/i18n/config";
import { SelectControl, SettingGroup, SettingItem } from "../components/SettingControls";

// Settings → General → Language: the app's language, the same pick as the
// site's switcher (kept on this device, never in an account). The app
// switches in place; notes are never touched.
export default function LanguageSetting() {
  const t = useTranslations("settings.general");
  const locale = useLocale() as Locale;
  const choose = useChooseLocale();

  return (
    <SettingGroup title={t("languageGroup")}>
      <SettingItem
        label={t("language")}
        description={t("languageDescription")}
        control={
          <SelectControl value={locale} onChange={(value) => isLocale(value) && choose(value)} ariaLabel={t("language")} fullWidth={false}>
            {LOCALES.map((option) => (
              <option key={option} value={option} lang={option}>
                {LOCALE_NAMES[option]}
              </option>
            ))}
          </SelectControl>
        }
      />
    </SettingGroup>
  );
}
