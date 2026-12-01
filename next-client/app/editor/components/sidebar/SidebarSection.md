# SidebarSection

Description: A titled, collapsible sidebar group, easy to tell from its neighbours: a full-width hairline above it (`border-edge`, edge to edge across the sidebar), then a header caption (`text-ui-caption`, semibold, muted) led by a disclosure chevron that is always shown (right when folded, down when open). The whole header folds or unfolds it; the optional ⋯ menu (`menu`, in `TabContextMenu`) shows on hover or focus, and while open. Folding is remembered by `storageKey` (`atom_sidebarCollapsed`), the same in every language (the English titles `Pinned` and `Files`, as saved before titles were translated); `defaultCollapsed` starts it folded until it is opened once.

## Local State & Storage
- State: `atom_sidebarCollapsed`; the open menu (local).
- Persistence: None.

## Dependencies
- Core: `TabContextMenu`, `Button`.
- Zero-Cloud: No network or telemetry side effects.

## Quick Usage
```tsx
<SidebarSection title={t("files.title")} storageKey="Files">…</SidebarSection>
```

## Props Overview
| Prop | Type | Default | Description |
|---|---|---|---|
| title | `string` | | Header, in the app's language |
| storageKey | `string` | | Its key in the saved folded state; never translated |
| menu? | `SectionMenuItem[]` | | ⋯ menu items |
| defaultCollapsed? | `boolean` | | Folded until opened |
| children | `ReactNode` | | Rows |
