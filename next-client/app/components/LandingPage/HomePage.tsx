import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { COMMON_MESSAGES, LANDING_MESSAGES } from "@/messages";
import type { Locale } from "@/app/i18n/config";
import { serializeJsonLd } from "@/app/utils/json-ld";
import { pageMetadata } from "@/app/utils/page-metadata";
import { SITE_URL } from "@/app/tools/content/tools";
import LanguagePrompt from "@/app/components/LanguageSwitcher/LanguagePrompt";
import LandingPage from "./LandingPage";
import { faqJsonLd } from "./landing-content";

// Keywords for each language, researched for its own searches rather than translated.
const KEYWORDS: Partial<Record<Locale, string[]>> = {
  de: [
    "Markdown Editor lokal",
    "Markdown Editor Datenschutz",
    "Markdown Editor offline",
    "Markdown Editor Browser",
    "Obsidian Alternative",
    "Notizen ohne Cloud",
  ],
};

/** The home page's metadata in `locale`. */
export function homeMetadata(locale: Locale): Metadata {
  const { meta } = LANDING_MESSAGES[locale];
  return pageMetadata({ path: "/", title: meta.title, description: meta.description, keywords: KEYWORDS[locale], locale });
}

/**
 * The home page in `locale` (app/page.tsx, app/de/page.tsx): its structured
 * data and the landing page with only that language's copy.
 */
export default function HomePage({ locale }: { locale: Locale }) {
  setRequestLocale(locale);
  const landing = LANDING_MESSAGES[locale];
  const softwareApplication = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "HermesMarkdown",
    applicationCategory: "ProductivityApplication",
    operatingSystem: "Web",
    url: SITE_URL,
    inLanguage: locale,
    description: landing.meta.appDescription,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    sameAs: ["https://github.com/marespopa/hermesmarkdown"],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(softwareApplication) }} />
      {/* Same questions and answers as the FAQ section on the page. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqJsonLd(landing.faq.items)) }} />
      <NextIntlClientProvider locale={locale} messages={{ ...COMMON_MESSAGES[locale], landing }}>
        {locale === "en" ? (
          <>
            <LanguagePrompt />
            <LandingPage />
          </>
        ) : (
          <div lang={locale}>
            <LandingPage />
          </div>
        )}
      </NextIntlClientProvider>
    </>
  );
}
