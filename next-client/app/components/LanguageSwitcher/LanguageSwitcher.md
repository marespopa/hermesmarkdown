# LanguageSwitcher

Description: The site's language picker, in the header (desktop and mobile menu) and the footer; never in the editor (the app's language is under Settings → General → Language). Closed, it shows a small SVG flag and the language code (`EN`, `DE`), so it reads the same on Windows, where emoji flags show as letters. Open, it's a two-row menu: each language with its flag, named in itself ("English", "Deutsch", each row with its own `lang`), the current one checked. English uses the US flag.

Picking a language saves it on this device (`atom_locale` in `localStorage["locale"]` and the first-party `locale` cookie, which holds only the language code) and, on a page with both versions, moves to the other one with `localizedPath` (`/terms` ↔ `/de/terms`), keeping the scroll position. On an English-only page (docs, tools) it stays put: the header and footer switch to the pick (`chromeLocale`) and the content stays English. Picking the current language only saves it. The saving and moving is `useChooseLocale` (`use-choose-locale.ts`), which Settings → Language and the palette's `Language: …` commands use too.

Keyboard: Tab to the button; Enter, Space or ↓/↑ open the menu with focus on the current language; ↑/↓, Home and End move; Enter picks; Esc closes and returns focus to the button; Tab closes. A press outside closes it. The button's accessible name is "Language: English" / "Sprache: Deutsch".

## LanguagePrompt
`LanguagePrompt.tsx`: the English home page's quiet offer of the German one, in place of a redirect. After the page paints it shows a small toast, always in German: "Auf Deutsch lesen?" with **Deutsch** (saves `de`, goes to `/de`) and × (saves `en`; never offered again). Left alone it fades after 10 s and is offered again on the next visit. It's offered when the saved pick is `de`, or when nothing is saved and the browser prefers German (`navigator.languages` has any `de-*`); `shouldOfferGerman` holds that rule. Hidden until `GERMAN_PUBLISHED` is on. Location is never used.

## Local State & Storage
- State: menu open (useState); `atom_locale` (`"auto" | "en" | "de"`).
- Persistence: `localStorage["locale"]`, cookie `locale` (one year, `SameSite=Lax`, path `/`).

## Dependencies
- Core: `next-intl` (`useLocale`, `common.language`), `next/navigation`, `Button` (`small`, `menu-row`, `icon-small`), `react-hot-toast` (prompt), `app/i18n/config`, `app/atoms/locale-atoms`, `flags.tsx`.
- Zero-Cloud: No network requests.

## Quick Usage
```tsx
<LanguageSwitcher />
<LanguageSwitcher direction="up" triggerClassName="!text-neutral-300" />
```

## Props Overview
| Prop | Type | Default | Description |
|---|---|---|---|
| direction | `"down" \| "up"` | `"down"` | Which way the menu opens |
| className | `string` | `""` | Classes on the wrapper |
| triggerClassName | `string` | `""` | Classes on the button (light text on the dark footer) |
