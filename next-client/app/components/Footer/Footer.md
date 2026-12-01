# Footer

Description: Site footer for marketing pages (hidden on `/editor`) with links (including Free Tools and one link per tool from the `app/tools/content/tools.ts` catalog), plus Alternatives and Guides columns generated from `ALTERNATIVES` and `GUIDES`, app version, the language switcher (opening upward), and the `ProductHuntBadge`/`ToolsCafeBadge` sub-components. Its words come from `common.footer` in `messages/<locale>/common.json`, so it speaks the page's language; the Privacy and Terms links lead to the German pages on a German page, and pages with no German version keep their English address.

## Local State & Storage
- State: None.
- Persistence: None - transient UI state.

## Dependencies
- Core: `next/link`, `next/image`, `next-intl`, `ClientOnly`, [LanguageSwitcher](../LanguageSwitcher/LanguageSwitcher.md), `package.json` version.
- Network: The badges load third-party images (`api.producthunt.com`, `tools.cafe`) when rendered. Outbound links go to GitHub and the author site. No telemetry. The Product Hunt badge is the "featured" launch badge: a neutral image in light mode and a dark image in dark mode (swapped with `dark:` classes).

## Quick Usage
```tsx
import Footer from "./Footer/Footer.component";

<Footer />
```

## Props Overview
| Prop | Type | Default | Description |
|---|---|---|---|
| (none) |  |  | Takes no props |
