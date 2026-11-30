# CustomProviders

Description: Root provider stack: a Jotai `Provider` bound to the default store, then `NextIntlClientProvider` with the shared `common` messages in the page's language (German under `/de`, English elsewhere, including the editor for now), wrapped around `ThemeProvider`. It also keeps `<html lang>` in step with that language on client-side navigation.

## Local State & Storage
- State: Jotai default store (`getDefaultStore()`), shared by all atoms.
- Persistence: None itself; persisted atoms handle their own `localStorage` keys.

## Dependencies
- Core: `jotai`, `next-intl`, `app/i18n/config` (`localeFromPath`), `messages` (`COMMON_MESSAGES`), `ThemeProvider`.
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
