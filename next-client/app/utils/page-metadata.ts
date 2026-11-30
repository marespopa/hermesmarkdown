import type { Metadata } from "next";
import { SITE_URL } from "@/app/tools/content/tools";
import { GERMAN_PUBLISHED, OG_LOCALES, hasGermanTwin, localizedPath, type Locale } from "@/app/i18n/config";
import enLanding from "@/messages/en/landing.json";

// Title and description of the home page; the root layout uses them as the
// site-wide defaults. The German ones are in messages/de/landing.json.
export const HOME_TITLE = enLanding.meta.title;
export const SITE_DESCRIPTION = enLanding.meta.description;

interface PageMetadataInput {
  // The page's English path, with a leading slash and no trailing one: "/" or "/tools".
  path: string;
  title: string;
  description: string;
  keywords?: string[];
  ogType?: "website" | "article";
  // The language of this version of the page; a German page lives at /de + path.
  locale?: Locale;
}

const absolute = (path: string) => (path === "/" ? SITE_URL : `${SITE_URL}${path}`);

// Metadata for a marketing page: its own canonical (so no page inherits the
// home page's), Open Graph and Twitter cards. The same shape as toolMetadata().
// A page with a German version also links the two (hreflang) once German is
// published; until then the German page is kept out of search.
export function pageMetadata({ path, title, description, keywords, ogType = "website", locale = "en" }: PageMetadataInput): Metadata {
  const twin = hasGermanTwin(path);
  const canonical = twin ? localizedPath(path, locale) : path;
  const linked = twin && GERMAN_PUBLISHED;
  return {
    title,
    description,
    ...(keywords ? { keywords } : {}),
    alternates: {
      canonical,
      ...(linked
        ? { languages: { en: localizedPath(path, "en"), de: localizedPath(path, "de"), "x-default": localizedPath(path, "en") } }
        : {}),
    },
    ...(locale === "de" && !GERMAN_PUBLISHED ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title,
      description,
      url: absolute(canonical),
      siteName: "HermesMarkdown",
      type: ogType,
      locale: OG_LOCALES[locale],
      ...(linked ? { alternateLocale: [OG_LOCALES[locale === "de" ? "en" : "de"]] } : {}),
      images: [{ url: "/assets/og-image.jpg", width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/assets/og-image.jpg"],
    },
  };
}
