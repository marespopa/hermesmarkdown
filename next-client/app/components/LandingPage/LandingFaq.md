# LandingFaq

Description: The home page's FAQ. Each question in `landing.faq.items` (five at most, from `messages/<locale>/landing.json`) is a native `<details>`, folded by default and opened by click or keyboard. A `+` turns into `×` when a question is open. Below the questions are small links to `/markdown-editor`, `/tools` and `/documentation`, and a line for readers coming from another editor linking `/alternatives` and `/guides` (hrefs in `landing-content.ts`). The link lines are rich messages (`t.rich`), so each language places its links in its own word order. The same list feeds the page's FAQPage JSON-LD ([HomePage](HomePage.md)).

## Local State & Storage
- State: none (the browser keeps each `<details>` open state). Persistence: none.

## Dependencies
- Core: `next-intl`, `TextLink`, `landing-content.ts`, `landing-styles.ts`. Zero-Cloud: no network requests.

## Quick Usage
```tsx
<LandingFaq />
```

## Props Overview
| Prop | Type | Default | Description |
|---|---|---|---|
| (none) |  |  | Takes no props |
