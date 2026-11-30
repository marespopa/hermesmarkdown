// The languages the site speaks and how their pages are addressed. English
// lives at the root and German under /de; only the pages listed in
// LOCALIZED_PATHS have a German twin. The app (/editor) has no locale in its
// URL.

export const LOCALES = ["en", "de"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

/** The German pages go live (indexed, in the sitemap, offered by the prompt) once a native speaker has reviewed them. */
export const GERMAN_PUBLISHED = false;

/** English paths that have a German version at `/de` + path. */
export const LOCALIZED_PATHS = ["/", "/privacy-policy", "/terms"] as const;

/** Each language's own name, written in that language, for the switcher. */
export const LOCALE_NAMES: Record<Locale, string> = { en: "English", de: "Deutsch" };

/** Open Graph locale codes. */
export const OG_LOCALES: Record<Locale, string> = { en: "en_US", de: "de_DE" };

export function isLocale(value: unknown): value is Locale {
  return LOCALES.includes(value as Locale);
}

/** The language a site path is in: German under /de, English everywhere else. */
export function localeFromPath(pathname: string | null | undefined): Locale {
  return pathname === "/de" || pathname?.startsWith("/de/") ? "de" : DEFAULT_LOCALE;
}

/** The English path behind a path in either language: "/de/terms" → "/terms", "/de" → "/". */
export function basePath(pathname: string): string {
  if (pathname === "/de") return "/";
  return pathname.startsWith("/de/") ? pathname.slice(3) : pathname;
}

export function hasGermanTwin(path: string): boolean {
  return (LOCALIZED_PATHS as readonly string[]).includes(basePath(path));
}

/**
 * The same page in `locale`: "/terms" → "/de/terms" and back. A page with no
 * German version leads to the German home page, and any German path leads
 * back to its English one.
 */
export function localizedPath(pathname: string, locale: Locale): string {
  const base = basePath(pathname);
  if (locale === DEFAULT_LOCALE) return base;
  if (!hasGermanTwin(base)) return "/de";
  return base === "/" ? "/de" : `/de${base}`;
}

/**
 * The language of the site's own words (header, footer, switcher) on a page.
 * A page with versions in both languages speaks its URL's. A page with only
 * an English version (docs, tools, the editor) follows the reader's saved
 * pick, so a German reader keeps a German header and footer whose links lead
 * back to the German pages. Its content stays English.
 */
export function chromeLocale(pathname: string | null | undefined, saved: Locale | "auto"): Locale {
  const pageLocale = localeFromPath(pathname);
  if (pageLocale !== DEFAULT_LOCALE || hasGermanTwin(pathname ?? "/")) return pageLocale;
  return saved === "auto" ? DEFAULT_LOCALE : saved;
}

/** The browser's first-visit guess: German for any de-* language, English otherwise. */
export function browserLocale(languages: readonly string[] | undefined): Locale {
  return languages?.some((lang) => lang.toLowerCase() === "de" || lang.toLowerCase().startsWith("de-")) ? "de" : DEFAULT_LOCALE;
}
