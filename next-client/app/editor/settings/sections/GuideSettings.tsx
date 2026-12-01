"use client";

import React from "react";
import Link from "next/link";
import { useSetAtom } from "jotai";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { atom_keyboardShortcutsOpen } from "@/app/atoms/ui-atoms";
import Button from "@/app/components/Button";
import { hasGermanTwin, localizedPath, type Locale } from "@/app/i18n/config";
import { version } from "@/package.json";
import { SettingGroup, SettingItem } from "../components/SettingControls";

// Each leads to the reader's language where the page has a German version.
const ABOUT_LINKS = [
  { href: "/what-is-hermes-md", key: "whatIs" },
  { href: "/contact", key: "contact" },
  { href: "/privacy-policy", key: "privacy" },
  { href: "/terms", key: "terms" },
] as const;

const actionButtonClass = "h-8 px-4 text-ui-footnote font-medium";

// Settings → General, after the profile groups: Help (shortcuts, docs) and
// About (version, links).
export default function GuideSettings() {
  const t = useTranslations("settings.general");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const setKeyboardShortcutsOpen = useSetAtom(atom_keyboardShortcutsOpen);

  return (
    <>
      <SettingGroup title={t("helpGroup")}>
        <SettingItem
          label={t("shortcuts")}
          description={t("shortcutsDescription")}
          control={
            <Button variant="secondary" onClick={() => setKeyboardShortcutsOpen(true)} className={actionButtonClass}>
              {t("showShortcuts")}
            </Button>
          }
        />
        <SettingItem
          label={t("documentation")}
          description={t("documentationDescription")}
          control={
            <Button variant="secondary" onClick={() => router.push("/documentation")} className={actionButtonClass}>
              {t("openDocs")}
            </Button>
          }
        />
      </SettingGroup>
      <SettingGroup title={t("aboutGroup")}>
        <SettingItem
          label={t("version")}
          description={t("versionDescription")}
          control={<span className="text-ui-footnote font-medium tabular-nums text-ink-muted dark:text-stone">{version}</span>}
        />
        <SettingItem
          label={t("links")}
          layout="stack"
          control={
            <nav aria-label={t("linksLabel")} className="flex flex-wrap gap-x-4 gap-y-1 text-ui-footnote">
              {ABOUT_LINKS.map((link) => (
                <Link key={link.href} href={hasGermanTwin(link.href) ? localizedPath(link.href, locale) : link.href} className="text-sage hover:underline">
                  {t(link.key)}
                </Link>
              ))}
            </nav>
          }
        />
      </SettingGroup>
    </>
  );
}
