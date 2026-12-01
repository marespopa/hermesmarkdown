# LanguageSetting

Description: The **Language** group at the top of Settings → General. A select with **English** and **Deutsch**, each named in itself (with its own `lang`), shows the app's current language. Picking one saves it on this device through `useChooseLocale` (the same pick as the site's flag switcher and the palette's `Language: …` commands). The app switches in place, with no reload; notes are never changed.

## Local State & Storage
- State: reads the language from next-intl (`useLocale`), which `CustomProviders` sets from `atom_locale`; writes `atom_locale`.
- Persistence: `localStorage["locale"]` and a first-party `locale` cookie (`setLocaleCookie`). Never an account.

## Dependencies
- Core: `next-intl`, `LanguageSwitcher/use-choose-locale`, `app/i18n/config` (`LOCALES`, `LOCALE_NAMES`), `SettingControls` (`SettingGroup`, `SettingItem`, `SelectControl`).
- Zero-Cloud: No network or telemetry side effects. Another language's words load from the site itself (`useAppMessages`), never from a translation service.

## Quick Usage
```tsx
// Rendered first in Settings → General.
<LanguageSetting />
```

## Props Overview
| Prop | Type | Default | Description |
|---|---|---|---|
| (none) | | | Reads and writes the saved language directly |
