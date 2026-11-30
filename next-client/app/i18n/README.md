# i18n

The site's languages: English at `/`, German under `/de`. Only the pages in `LOCALIZED_PATHS` have a German version (today `/`, `/privacy-policy`, `/terms`); the editor is English for now. Translations ship with the site as JSON. Nothing calls a translation service, and every page stays static.

| File | Purpose |
|---|---|
| `config.ts` | Locales, `LOCALIZED_PATHS`, path helpers (`localeFromPath`, `localizedPath`, `basePath`), `browserLocale`, and `GERMAN_PUBLISHED`. |
| `request.ts` | next-intl's request config (wired in `next.config.js`). Pages always name their locale, so no route reads headers or cookies. |
| `messages.test.ts` | Fails on a key in one language and not the other, on changed `{placeholders}` or `<tags>`, and on empty messages. |
| `intl.test-utils.tsx` | `renderWithIntl(ui, { locale })` and `IntlWrapper` for component tests. |

Messages live in `messages/<locale>/<surface>.json` (`common`: header, footer, switcher; `landing`: home page) and are typed (`types/next-intl.d.ts`), so a misspelled key fails `tsc`. The shared `common` messages ship with the layout ([CustomProviders](../components/CustomProviders.md)). A page with more copy loads its own on the server and nests a provider ([HomePage](../components/LandingPage/HomePage.md)). Long legal prose is written per language as components instead (`PrivacyContent.<locale>.tsx`).

On English-only pages (docs, tools) the header and footer follow the saved pick (`chromeLocale`), so their links lead back to the German pages; the content and `<html lang>` stay English.

The reader's pick is `atom_locale` (`app/atoms/locale-atoms.ts`), mirrored to a first-party `locale` cookie. Location is never used. Folders whose words come from messages lint with `react/jsx-no-literals` (`eslint.config.mjs`).

**Adding a translated surface:** add `messages/en/<surface>.json` and its German twin, register them in `messages/index.ts`, replace literals with `useTranslations`, and add the folder to the lint rule.

**Going live with German:** after a native speaker's review, set `GERMAN_PUBLISHED = true`. That one switch adds hreflang, drops `noindex` on `/de`, lists `/de` in the sitemap and turns on the "Auf Deutsch lesen?" prompt.
