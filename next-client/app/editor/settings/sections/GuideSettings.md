# GuideSettings

Description: The rest of the Settings → General section, after the Profile and Your Data groups (`ProfileSettings`). **Help** opens the global keyboard shortcuts overlay or the `/documentation` page. **About** shows the app version (from `package.json`) and links to the What is HermesMarkdown, Contact, Privacy, and Terms pages. Its words come from `settings.general`; in German, Privacy and Terms lead to `/de/privacy-policy` and `/de/terms`, the English-only pages stay as they are.

## Local State & Storage
- State: writes `atom_keyboardShortcutsOpen` (ephemeral).
- Persistence: None.

## Dependencies
- Core: `SettingControls`, `Button`, `next/link`, `next/navigation` (`useRouter`), `next-intl`, `app/i18n/config` (`hasGermanTwin`, `localizedPath`).
- Zero-Cloud: No network or telemetry side effects.

## Quick Usage
```tsx
<GuideSettings />
```

## Props Overview
| Prop | Type | Default | Description |
|---|---|---|---|
| (none) | | | Self-contained |
