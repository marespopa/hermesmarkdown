// The home page's structure, section by section. The words live in the
// message files (messages/<locale>/landing.json); this module says which
// chapters there are and in what order. The FAQ is also the home page's
// FAQPage structured data (app/page.tsx, app/de/page.tsx), so the two never
// drift.

import type { Messages } from "@/messages";

export type LandingFaq = { q: string; a: string };
export type LandingSpec = { label: string; value: string };

export type LandingDemo = "palette" | "table" | "render" | "focus" | "files";
export type LandingFeatureId = keyof Messages["landing"]["features"];
/** One chapter: an eyebrow, a headline and a sentence on one side, its live demo on the other. */
export type LandingFeature = { id: LandingFeatureId; demo: LandingDemo };

// One feature each, shown working. Nothing here appears until you ask for it:
// the palette and the Markdown itself bring it up.
export const LANDING_FEATURES: LandingFeature[] = [
  { id: "palette", demo: "palette" },
  { id: "tables", demo: "table" },
  { id: "render", demo: "render" },
  { id: "focus", demo: "focus" },
];

/** The files chapter, after the features. */
export const LANDING_FILES: LandingFeature = { id: "files", demo: "files" };

// Where to go from the FAQ for readers weighing HermesMarkdown against
// another editor, or looking for a how-to.
export const LANDING_ALTERNATIVES_HREF = "/alternatives";
export const LANDING_GUIDES_HREF = "/guides";

/** The FAQ as FAQPage structured data, in the page's language. */
export function faqJsonLd(items: readonly LandingFaq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
}
