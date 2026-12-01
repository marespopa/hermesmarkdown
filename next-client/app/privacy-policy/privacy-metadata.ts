import type { Metadata } from "next";
import { GERMAN_PUBLISHED, type Locale } from "@/app/i18n/config";
import { pageMetadata } from "@/app/utils/page-metadata";

const COPY: Record<Locale, { title: string; description: string }> = {
  en: {
    title: "Privacy Policy — HermesMarkdown",
    description: "HermesMarkdown is local-first and collects no personal data. Read our privacy policy.",
  },
  de: {
    title: "Datenschutzerklärung — HermesMarkdown",
    description: "HermesMarkdown arbeitet lokal (local-first) und erhebt keine personenbezogenen Daten. Lies unsere Datenschutzerklärung.",
  },
};

/** The privacy policy's metadata in `locale`; search engines index it but don't follow its links. */
export function privacyMetadata(locale: Locale): Metadata {
  const base = pageMetadata({ path: "/privacy-policy", ...COPY[locale], locale });
  return { ...base, robots: { index: locale === "en" || GERMAN_PUBLISHED, follow: false } };
}
