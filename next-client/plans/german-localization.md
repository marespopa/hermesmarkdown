# German localization — steps 1–2 (foundation + German landing)

## Context
The PRD asks for German versions of the landing page and the app, plus an EN/DE switcher. Today nothing is localized: there's no i18n library, `lang="en"` is hard-coded, and there's no middleware. Every marketing page is static on Netlify.

This plan covers rollout steps 1–2 only. Step 3 (app UI: about 172 files and about 230 toast calls, Settings → Language, the palette action, German date formats, palette search in both languages) gets its own plan once this ships.

Decisions made with the user:
- **First visit:** a quiet "Auf Deutsch lesen?" prompt instead of a redirect. No proxy is added, and every page stays static.
- **English flag:** the US flag.
- **Out of scope:** the welcome doc and voice input, because neither exists in the code. The first-run hint toast is translated in step 3.

Shipped in release 6.64.0 (6.63.0 had already merged when work started).

## 1. Foundation
- **Add `next-intl`** (v4, App Router), using only its message lookup, not its routing or middleware.
  - `next.config.js`: wrap with `createNextIntlPlugin("./app/i18n/request.ts")`.
  - `app/i18n/request.ts`: `getRequestConfig` resolves to `requestLocale ?? "en"`. Server code always passes `{ locale }` explicitly (`getTranslations({ locale, namespace })`), so no route turns dynamic.
  - Before writing code, read the i18n guide in `node_modules/next/dist/docs/` (AGENTS.md rule; reading it was blocked during planning).
- **`app/i18n/config.ts`:**
  - `LOCALES = ["en","de"] as const`, `DEFAULT_LOCALE = "en"`, type `Locale`.
  - `LOCALIZED_PATHS = ["/", "/privacy-policy", "/terms"]`.
  - `localizedPath(path, locale)`, which maps `/x` ↔ `/de/x` and falls back to `/de` or `/` when a page has no twin.
  - `localeFromPath(pathname)`.
  - `GERMAN_PUBLISHED` (initially `false`), which gates indexing (see below).
- **Messages:** one folder per locale, one file per surface: `messages/en/{common,landing}.json` and `messages/de/{common,landing}.json`.
  - `common` covers the header, footer, switcher and German prompt. Steps 3+ add `app`, `settings`, `editor` and so on.
  - `messages/index.ts` exports a loader per locale and namespace.
  - ICU format is used for variables and plurals.
- **Typed keys:** `global.d.ts` declares next-intl's `AppConfig { Locale; Messages: typeof en }`, so a wrong key fails `tsc`.
- **Locale preference atom:** `atom_locale = atomWithChoiceStorage("locale", LOCALES, null-ish)`, reusing `app/atoms/choice-storage.ts`, in `app/atoms/ui-atoms.ts` or a new `locale-atoms.ts`. It sits next to a cookie writer, `setLocaleCookie(locale)` (`locale=…; Path=/; Max-Age=31536000; SameSite=Lax`), so a later step-3 app open and any future server use can read it. The cookie holds no personal data, and nothing reads location.
- **CI quality gates** (both run in CI's normal test and lint jobs):
  - `app/i18n/messages.test.ts` fails if any key exists in `en` but not in `de` (or the reverse), or if a message's ICU placeholders differ between the two languages.
  - ESLint: enable `react/jsx-no-literals` (eslint-plugin-react is already present) as `error`, but only for the folders converted here: `app/components/LandingPage/**`, `Header/**`, `Footer/**` and `LanguageSwitcher/**`. Step 3 widens the list folder by folder.
  - Visual-regression screenshots are deferred, because there's no Playwright here (memory rule). Clipping is checked by hand (see Verification).

## 2. Extract the English strings (no visible change)
Use `useTranslations` / `getTranslations` in place of literals:
- **`app/components/LandingPage/landing-content.ts`** (about 45 strings: headline, privacy statement, features, specs, FAQ). It becomes key lists; the copy moves to `landing.json`. `LANDING_FAQ` is used by `app/page.tsx` for the FAQ JSON-LD, so build it with `getTranslations`.
- **The landing components:** `LandingPage.tsx`, `LandingHero.tsx`, `LandingSpecs.tsx`, `LandingFaq.tsx`, `LandingThemePicker.tsx` and `FloatingStartButton.tsx`.
- **The demos:** the `HERO_SCRIPT` in `LandingLoop.tsx` and the scripts and labels in `DemoPalette`, `DemoTable`, `DemoRender`, `DemoFocus` and `DemoFiles`. They move to `landing.demo.*` so key parity covers them too.
- **Header and footer:** `Header/Navigation/NavigationLinks.tsx`, `MobileNavigationLinks.tsx` and `Footer/Footer.component.tsx`. Tool, alternative and guide link names stay English, because those pages aren't translated.
- **Metadata:** `HOME_TITLE`, `SITE_DESCRIPTION` and the `SoftwareApplication` JSON-LD text move into `landing.meta.*`.
- **Tests:** `Demos.test.tsx`, `LandingLoop.test.tsx` and the other landing tests render through a small `renderWithIntl(ui, locale="en")` helper (new, under `app/test-utils/`), so their English assertions keep working.

## 3. Providers, without a flash of English
- **`CustomProviders.tsx`:** inside Jotai, add `<NextIntlClientProvider locale={localeFromPath(pathname)} messages={common[locale]}>`. Both `common` files are imported statically (a few KB) so the header and footer render in the right language on the server. The editor keeps `en` until step 3.
- **Landing pages:** `app/page.tsx` and the new `app/de/page.tsx` each wrap `LandingPage` in a nested provider. Its messages are `{ ...common, ...landing }` for that locale, loaded on the server, so only that locale's landing copy is shipped.
- **`<html lang>`:** one root layout can't emit `de` statically without moving every route into route groups (that would break about 200 relative and `@/app/...` imports). Instead:
  - The pre-paint `InlineScript` in `app/layout.tsx` gets a line that sets `document.documentElement.lang = "de"` on `/de` paths.
  - The German page body is wrapped in `<div lang="de">`, so screen readers and Google's renderer see German.
  - **Known gap:** "view source" still shows `<html lang="en">`. A route-group move can close this later if needed.

## 4. German pages
- **New routes** (static), sharing components with the English ones:
  - `app/de/page.tsx`
  - `app/de/privacy-policy/page.tsx`
  - `app/de/terms/page.tsx`
- **Legal text:** the legal pages are long prose, so each gets locale-specific content components (`PrivacyContent.en.tsx` / `.de.tsx`, same for terms) instead of JSON messages. These files are exempt from the literal-string lint rule.
- **German copy:** I draft it from the PRD glossary and tone rules (informal "du"; Markdown, Tab, Frontmatter and BYOK stay in English; "Deine Dateien bleiben auf deinem Rechner"). It is a draft until a native reviewer signs off.
  - While `GERMAN_PUBLISHED` is `false`, `/de` pages carry `robots: noindex`, are left out of the sitemap, and the German prompt is hidden.
  - The switcher still works, for review on staging.
  - Turning the flag on is the go-live step after review.
- **Impressum:** not built yet. It stays an open legal question from the PRD, and the footer Legal column has room for it.

## 5. SEO
- **`pageMetadata`** (`app/utils/page-metadata.ts`) takes a `locale` argument. For paths in `LOCALIZED_PATHS` it adds `alternates.languages`: `{ en, de, "x-default": en }`, with a separate canonical per language. It also sets `openGraph.locale` (`en_US` / `de_DE`) plus `alternateLocale`.
- **`privacy-policy/layout.tsx` and `terms/layout.tsx`** switch from hand-written metadata to `pageMetadata`.
- **`app/sitemap.ts`** gives each localized entry `alternates.languages` and lists the `/de` URLs once `GERMAN_PUBLISHED` is on. `sitemap.test.ts` gains a test for both cases.
- **German titles and descriptions** are written around researched keywords ("Markdown Editor lokal", "Markdown Editor Datenschutz", "Markdown Editor offline"), not translated word for word.

## 6. Language switcher
New component `app/components/LanguageSwitcher/LanguageSwitcher.tsx`, with its own `.md` and an entry in the directory README:
- **Closed:** a `Button variant="icon"`-sized trigger with flag and code (e.g. 🇺🇸 EN). Accessible name: "Language: English" / "Sprache: Deutsch".
- **Open:** a small menu with two `Button variant="menu-row"` rows, "English" and "Deutsch". Each row has its own `lang`, and the current one has a check mark.
- **Flags:** inline SVGs (`flags.tsx`: US and DE), about 16×12 with `rounded-[2px]`, so they look the same on Windows.
- **Keyboard:** Tab and Enter/Space open the menu, ↑/↓ move between rows, Esc closes it and focus goes back to the trigger.
- **Selecting a language** saves `atom_locale` and the cookie, then `router.push(localizedPath(pathname, next))` and keeps the scroll position. The page switches with no full reload, because both are in the same root layout.
- **Style:** minimal chrome, with the accent only on focus.
- **Placement:**
  - Next to the theme toggle in `NavigationLinks.tsx`.
  - In `MobileNavigationLinks.tsx`.
  - In the footer's bottom row.
  - Not in the editor.
- **German prompt** (`LanguagePrompt.tsx`, `/` only, client-side after mount): it uses the existing `showActionToast` from `app/components/Toastr`, so the layout doesn't shift.
  - It shows when the saved choice is `de`, or when nothing is saved and `navigator.languages` includes `de-*`.
  - Its text is "Auf Deutsch lesen?" with a "Deutsch" button. Pressing it switches the language.
  - Dismissing it saves `en`, and it never shows again.
  - No redirects anywhere.

## Critical files
- **New:**
  - `app/i18n/{config,request}.ts`
  - `messages/{en,de}/*.json`, `messages/index.ts`
  - `global.d.ts`
  - `app/i18n/messages.test.ts`
  - `app/components/LanguageSwitcher/*` (component, flags, prompt, docs, tests)
  - `app/de/**` (the German routes)
  - `app/test-utils/render-with-intl.tsx`
- **Changed:**
  - `next.config.js`, `package.json`, `eslint.config.mjs`
  - `app/layout.tsx`, `app/page.tsx`
  - `app/components/CustomProviders.tsx`
  - `app/components/LandingPage/*`
  - `Header/Navigation/*`, `Footer/Footer.component.tsx`
  - `app/utils/page-metadata.ts`, `app/sitemap.ts` (+ test)
  - the privacy and terms pages and layouts
  - the matching `.md` docs for each changed component

## Verification
Per the memory rules, no build or tests run automatically, and there's no Playwright.
- **When asked, or in CI:** `corepack yarn tsc --noEmit`, `corepack yarn lint`, and `corepack yarn vitest run`. These cover the key-parity, sitemap, switcher and landing tests.
- **Switcher tests:** keyboard open, arrow and Esc; `aria` name; each row's `lang`; selecting saves the atom and cookie and pushes `/de`; the prompt shows only for a German browser with nothing saved, or with a saved `de`.
- **Manual check by the user on a dev or staging build:**
  - `/` stays English and looks the same as today.
  - `/de` is fully German, including the demo and the footer.
  - The switcher round-trips between `/terms` and `/de/terms`.
  - The choice survives a browser restart.
  - The page source of `/de` shows the German title and description, the `hreflang` links and `noindex` while unpublished.
  - Nothing is clipped at 1280 px and 375 px.
  - Flags render on Windows.

## As built (deviations from the plan above)
- **The prompt is its own small toast**, not `showActionToast`: that toast can't tell a dismissal from a timeout. The prompt has **Deutsch** and ×; left alone it fades and is offered again next visit.
- **The legal pages share a frame**, `app/components/LegalPage`, with per-language text components. The privacy policy and terms (both languages) now say that the one cookie is the language cookie; they previously said "no cookies". Both dates moved to November 30, 2026.
- **hreflang is gated too**: with `GERMAN_PUBLISHED` off, English pages carry no `alternates.languages`, so nothing points search engines at the unreviewed German pages.
- **The test helper** is `app/i18n/intl.test-utils.tsx` (`renderWithIntl`), following the repo's `*.test-utils.ts` naming.
- **Navbar** (logo link and the menu button's label) is translated as well.

## Going live
1. A native German reviewer edits `messages/de/*.json`, `app/privacy-policy/PrivacyContent.de.tsx` and `app/terms/TermsContent.de.tsx` (`/de` works on staging while unpublished).
2. Set `GERMAN_PUBLISHED = true` in `app/i18n/config.ts`. That one switch adds hreflang, drops `noindex` on `/de`, lists `/de` in the sitemap and turns on the prompt.
