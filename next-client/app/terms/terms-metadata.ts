import type { Metadata } from "next";
import { GERMAN_PUBLISHED, type Locale } from "@/app/i18n/config";
import { pageMetadata } from "@/app/utils/page-metadata";

const COPY: Record<Locale, { title: string; description: string }> = {
  en: {
    title: "Terms of Service — HermesMarkdown",
    description:
      "Review HermesMarkdown's terms of service, including your responsibilities and the conditions for using our local-first Markdown editor.",
  },
  de: {
    title: "Nutzungsbedingungen — HermesMarkdown",
    description:
      "Die Nutzungsbedingungen von HermesMarkdown: deine Verantwortung und die Bedingungen für die Nutzung unseres lokalen Markdown-Editors.",
  },
};

/** The terms' metadata in `locale`; search engines index them but don't follow their links. */
export function termsMetadata(locale: Locale): Metadata {
  const base = pageMetadata({ path: "/terms", ...COPY[locale], locale });
  return { ...base, robots: { index: locale === "en" || GERMAN_PUBLISHED, follow: false } };
}
