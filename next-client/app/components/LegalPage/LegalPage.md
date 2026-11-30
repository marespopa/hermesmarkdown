# LegalPage

Description: The shared frame of the privacy policy and the terms, in every language: the soft background, [PageHero](../PageHero/PageHero.md) with a Back button, the text in a prose column, its "Last Updated" and contact line, and the related-pages links. Each language writes its own text as a component (`app/privacy-policy/PrivacyContent.en.tsx` / `.de.tsx`, `app/terms/TermsContent.en.tsx` / `.de.tsx`) that renders `LegalPage` with its words; `LegalSection` is one titled part. A non-English page passes `lang`, set on its `<main>`.

## Local State & Storage
- State: None.
- Persistence: None.

## Dependencies
- Core: `PageHero`, `TextLink`, `next/link`.
- Zero-Cloud: No network requests.

## Quick Usage
```tsx
<LegalPage title="Terms of Service" intro="…" labels={{ back: "← Back", updated: "Last Updated: …", contact: "Contact", related: "Related pages" }} related={[{ href: "/privacy-policy", label: "Privacy Policy" }]}>
  <LegalSection title="1. The Service">…</LegalSection>
</LegalPage>
```

## Props Overview
| Prop | Type | Default | Description |
|---|---|---|---|
| title, intro | `string` |  | The hero |
| lang | `string?` |  | The page's language when not English |
| labels | `{ back, updated, contact, related }` |  | The frame's words in the page's language |
| related | `{ href, label }[]` |  | Links under the text |
| children | `ReactNode` |  | The `LegalSection`s |
