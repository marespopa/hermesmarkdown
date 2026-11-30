# UI Components

Shared, app-agnostic UI primitives. Each component has a sibling `<Name>.md` (state, storage, network, usage, props).

- Use these primitives instead of raw HTML controls. Styling uses Tailwind design tokens (`globals.scss` → `tailwind.config.js`), with dark mode via `html.dark`.
- Overlays (dialogs, palette, sheets) build on `OverlayLayer/OverlayPanel` for focus trap, dismissal, and scroll lock.
- Network: only `MainPage` (production page-view analytics script) and the `Footer` badges (third-party images) load external resources.

| Component | Role |
|---|---|
| [Button](Button/Button.md) | Base `<button>` primitive with variant-driven styling, used for every clickable control in the app. |
| [ClientOnly](ClientOnly/ClientOnly.md) | Renders children only after mount, avoiding SSR hydration mismatches for browser-only UI. |
| [CommandPalette](CommandPalette/CommandPalette.md) | Unified quick-open and command surface (`Ctrl/Cmd+P` / Shift twice for files, `Ctrl/Cmd+Shift+P` for commands). |
| [CustomProviders](CustomProviders.md) | Root provider stack: a Jotai `Provider` bound to the default store, wrapped around `ThemeProvider`. |
| [DialogModal](DialogModal/DialogModal.md) | Modal dialog shell (built on `OverlayPanel`), plus `GlobalDialog`, the app-wide alert/confirm/prompt/select/new-file dialog driven by an atom. |
| [ErrorBoundary](ErrorBoundary.md) | Class error boundary that catches render errors and shows a retry/home fallback instead of a blank page. |
| [Footer](Footer/Footer.md) | Site footer for marketing pages (hidden on `/editor`) with links, app version, and the `ProductHuntBadge`/`ToolsCafeBadge` sub-components. |
| [Header](Header/Header.md) | Marketing-page header with `Navbar`, navigation links, the language switcher and a theme toggle. |
| [LanguageSwitcher](LanguageSwitcher/LanguageSwitcher.md) | The EN/DE flag menu in the header and footer; saves the pick on the device and moves to the same page in that language. Also `LanguagePrompt`, the English home page's quiet "Auf Deutsch lesen?" offer. |
| [LegalPage](LegalPage/LegalPage.md) | The shared frame of the privacy policy and terms in every language. |
| [InlineScript](InlineScript.md) | Inline `<script>` that runs once during HTML parsing (theme init) without React's client-side script warning. |
| [Input](Input/Input.md) | Labelled text/number/password/date input with clear button, debounce, and password reveal; also exports `BareInput` (unlabelled) and `Select`. |
| [KeyboardShortcutsOverlay](KeyboardShortcutsOverlay/KeyboardShortcutsOverlay.md) | Overlay listing every registered command that has a shortcut, grouped by category and formatted for the user's platform. |
| [HomePage](LandingPage/HomePage.md) | The home page in one language (`/` or `/de`): structured data, metadata and the landing page with that language's messages. |
| [LandingPage](LandingPage/LandingPage.md) | Home route hero with an entry point into the editor, plus a "welcome back" toast when a local file is already open, and a floating Start writing button once the hero scrolls away. |
| [FloatingStartButton](LandingPage/FloatingStartButton.md) | The home page's floating Start writing pill, shown while the hero's button is scrolled out of view. |
| [LandingLoop](LandingPage/LandingLoop.md) | The home hero's demo: a silent, looping animation of a note being typed, drawn by the page, with marks only on the caret's line. |
| [LandingThemePicker](LandingPage/LandingThemePicker.md) | The home page's theme selector: light/dark mode and the palettes for each, the same picks as Settings → Appearance. |
| [LandingHero](LandingPage/LandingHero.md) | The home page's first screen: wordmark, headline, one line, Start writing, docs link, and the typing demo as centrepiece. |
| [LandingFeature](LandingPage/LandingFeature.md) | One home page chapter: eyebrow, headline and sentence beside a live demo, sides alternating. |
| [LandingSpecs](LandingPage/LandingSpecs.md) | The home page's specs table: each fact and trade-off said once. |
| [LandingFaq](LandingPage/LandingFaq.md) | The home page's FAQ, each answer folded under its question. |
| [Reveal](LandingPage/Reveal.md) | A home page section's one-time fade-and-rise entrance; still under reduced motion. |
| [DemoFrame](LandingPage/DemoFrame.md) | The window-framed editor sheet every home page demo is drawn in. |
| [DemoFiles](LandingPage/DemoFiles.md) | The files chapter's still: a folder of .md files and one open as plain text. |
| [LoadingBar](LoadingBar/LoadingBar.md) | Slim top-of-viewport progress bar for short waits (file switching); appears after 150ms. |
| [LoadingOverlay](LoadingOverlay/LoadingOverlay.md) | Full-screen loading veil with optional text, set in the user's rendered font. |
| [MainPage](MainPage.md) | Root layout shell that mounts providers, the palette, toasts, `GlobalDialog`, and the header/footer. |
| [OverlayLayer](OverlayLayer/OverlayLayer.md) | `OverlayPanel`/`OverlayBackdrop`: portal, dismissal, focus trap, and scroll lock. |
| [PerfReadout](PerfReadout/PerfReadout.md) | Dev-only readout of open, typing, storage, sidebar and palette timings (last and p75) and long tasks; toggled from the palette or `?perf=1`. |
| [Portal](Portal/Portal.md) | Renders children into `document.body` via `createPortal` once the component has mounted on the client. |
| [TagPill](TagPill/TagPill.md) | The one tag look (editor pill): rounded, hairline border, sage for workflow tags, muted otherwise; `tag`, `label`, `trailing`. |
| [CountBadge](CountBadge/CountBadge.md) | The one look for a count (tags, task groups, the Tasks header and tabs, the word count): small, tabular, faint, `1,204`; `floating` puts it on a flat chip. |
| [PageHero](PageHero/PageHero.md) | The opening of the Documentation, Contact, Terms and Privacy pages: one headline, intro and optional Back button, so their heroes match. |
| [PrivateBadge](PrivateBadge/PrivateBadge.md) | Small lock icon (`aria-label="Private note"`) marking private notes and their tasks in listings. |
| [ServiceWorkerRegister](ServiceWorkerRegister.md) | Registers the offline service worker; new versions activate silently. |
| [ThemeProvider](ThemeProvider.md) | Applies the resolved light/dark theme class to `<html>` in a layout effect, so the theme switches without a flash. |
| [TemplateDialog](TemplateDialog/README.md) | Vault template picker and "Fill in the template" questions form, driven by `atom_templateDialog` via `useTemplateDialog()`; `TemplateDialogHost` is mounted once in `MainPage`. |
| [TextLink](TextLink/TextLink.md) | The one link primitive: site paths through `next/link`, same-page anchors and mail as plain links, other sites in a new tab; `inline` (ink, underlined), `quiet` and `unstyled` variants, all with the shared focus ring. |
| [Toast](Toast/Toast.md) | Persistent call-to-action card with icon, title, action button, and an optional inline name field. |
| [Toastr](Toastr/Toastr.md) | Styled `react-hot-toast` helpers for transient success, error, copy, and save-state notifications. |
| [Toggle](Toggle/Toggle.md) | Accessible on/off switch for boolean settings. |
| [Tooltip](Tooltip.md) | CSS-only delayed hover tooltip for icon-only controls, with an optional shortcut hint. |
| [Typeahead](Typeahead/Typeahead.md) | Input with a portaled suggestion list filtered from local options, supporting comma-separated multi-values (for example tags). |
