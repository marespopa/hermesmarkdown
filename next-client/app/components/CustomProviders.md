# CustomProviders

Description: Root provider stack: a Jotai `Provider` bound to the default store, then `NextIntlClientProvider` with the shared `common` messages (header, footer, switcher) and the app's messages (`editor`, `palette`, `settings`, `shell`: the command palette, the app-wide and settings commands, global as the palette is), wrapped around `ThemeProvider`. Their language is `chromeLocale`: the URL's on a page with both versions (`/` ↔ `/de`), the saved pick (`atom_locale`) on an English-only page such as the docs or tools and in the app (`/editor`), so a German reader keeps a German header and footer that lead back to the German pages while the page content stays English. The server knows no saved pick, so hydration uses none and the pick applies right after (`useHydrated`), which keeps the server and client renders identical. The app's English messages ship with the layout; another language's are fetched once it's in use (`useAppMessages`, `app/i18n/use-app-messages.ts`), so a German reader on `/de` already has them before opening the app, and until they arrive the app's words stay English. `<html lang>` names the content, so it follows the URL only, including on client-side navigation.

## Local State & Storage
- State: Jotai default store (`getDefaultStore()`), shared by all atoms.
- Persistence: None itself; persisted atoms handle their own `localStorage` keys.

## Dependencies
- Core: `jotai`, `next-intl`, `app/atoms/locale-atoms`, `app/i18n/config` (`chromeLocale`, `localeFromPath`), `app/i18n/use-app-messages`, `messages` (`COMMON_MESSAGES`, `EN_APP_MESSAGES`), `ThemeProvider`.
- Zero-Cloud: No telemetry. Another language's app messages are a chunk of this site, never a translation service.

## Quick Usage
```tsx
import CustomProviders from "./CustomProviders";

<CustomProviders>{children}</CustomProviders>
```

## Props Overview
| Prop | Type | Default | Description |
|---|---|---|---|
| children | `ReactNode` |  | App tree |
