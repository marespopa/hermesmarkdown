# HomePage

Description: The home page in one language, rendered by `app/page.tsx` (`locale="en"`, at `/`) and `app/de/page.tsx` (`locale="de"`, at `/de`). A server component: it calls `setRequestLocale` so the page stays static, writes the SoftwareApplication and FAQPage JSON-LD in that language, and wraps [LandingPage](LandingPage.md) in a `NextIntlClientProvider` with only that language's `common` and `landing` messages. The German page's content sits in `<div lang="de">`; the English one also mounts [LanguagePrompt](../LanguageSwitcher/LanguageSwitcher.md#languageprompt). `homeMetadata(locale)` gives the page's title, description, keywords (the German ones researched for German searches), canonical, hreflang once German is published, and `noindex` on `/de` until then (`pageMetadata`).

## Local State & Storage
- State: None.
- Persistence: None.

## Dependencies
- Core: `next-intl` (`NextIntlClientProvider`, `setRequestLocale`), `messages` (`COMMON_MESSAGES`, `LANDING_MESSAGES`), `pageMetadata`, `serializeJsonLd`, `faqJsonLd` (`landing-content.ts`).
- Zero-Cloud: No network requests.

## Quick Usage
```tsx
export const metadata = homeMetadata("de");
export default function GermanHomePage() {
  return <HomePage locale="de" />;
}
```

## Props Overview
| Prop | Type | Default | Description |
|---|---|---|---|
| locale | `"en" \| "de"` |  | The page's language |
