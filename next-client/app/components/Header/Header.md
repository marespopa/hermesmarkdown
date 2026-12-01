# Header

Description: Marketing-page header. It wraps `Navbar` (logo plus desktop `NavigationLinks`/`MobileNavigationLinks` with a theme toggle) and is hidden on `/editor`. The mobile menu uses the shared round `Button` close treatment with the `IoClose` glyph.

## Local State & Storage
- Links: Home, Documentation, Tools (`/tools`), Contact, then the language switcher and the theme toggle, on desktop (`NavigationLinks`) and in the mobile menu (`MobileNavigationLinks`). Words come from `common` in `messages/<locale>/common.json`; on a German page Home and the logo lead to `/de`.
- State: `Navbar` keeps menu-open useState plus `useIsMobile`/`useResolvedTheme`. The navigation links read and write `atom_theme`.
- Persistence: `atom_theme` → `localStorage["theme"]`.

## Dependencies
- Core: `next/link`, `next/image`, `next-intl`, `Button`, `Portal`, `react-icons`, `app/utils/theme`, [LanguageSwitcher](../LanguageSwitcher/LanguageSwitcher.md).
- Zero-Cloud: No network or telemetry side effects.

## Quick Usage
```tsx
import Header from "./Header";

<Header />
```

## Props Overview
| Prop | Type | Default | Description |
|---|---|---|---|
| (none) |  |  | `Header`/`Navbar` take no props |
| handleClose | `() => void` |  | `MobileNavigationLinks` close handler |
| label, href, action? | `string, string, () => void` |  | `NavigationLink` props |
