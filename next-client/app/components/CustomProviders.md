# CustomProviders

Description: Root provider stack: a Jotai `Provider` bound to the default store, then `NextIntlClientProvider` with the shared `common` messages (header, footer, switcher), wrapped around `ThemeProvider`. Their language is `chromeLocale`: the URL's on a page with both versions (`/` ↔ `/de`), the saved pick (`atom_locale`) on an English-only page such as the docs or tools, so a German reader keeps a German header and footer that lead back to the German pages while the page content stays English. `<html lang>` names the content, so it follows the URL only, including on client-side navigation.

## Local State & Storage
- State: Jotai default store (`getDefaultStore()`), shared by all atoms.
- Persistence: None itself; persisted atoms handle their own `localStorage` keys.

## Dependencies
- Core: `jotai`, `next-intl`, `app/atoms/locale-atoms`, `app/i18n/config` (`chromeLocale`, `localeFromPath`), `messages` (`COMMON_MESSAGES`), `ThemeProvider`.
- Zero-Cloud: No network or telemetry side effects.

## Quick Usage
```tsx
import CustomProviders from "./CustomProviders";

<CustomProviders>{children}</CustomProviders>
```

## Props Overview
| Prop | Type | Default | Description |
|---|---|---|---|
| children | `ReactNode` |  | App tree |
