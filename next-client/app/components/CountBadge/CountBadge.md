# CountBadge

The one look for a count: small (`text-ui-caption`), tabular, faint, with the app language's thousands separators (`1,204` in English, `1.204` in German). Every count in a listing or bar uses it, so Tasks, the Tags page and the editor's word count read alike.

## Props

| Prop | Type | Default | Notes |
|------|------|---------|-------|
| `count` | `number` | — | Formatted with `formatCount` in the app's language (`useLocale`). |
| `label` | `string` | — | The whole text in place of the bare number, words included, from the caller's messages: `WordCountPill` passes `editor.markdown.wordCount` ("1.204 Wörter"). |
| `variant` | `"inline" \| "floating"` | `"inline"` | `floating`: the same faint text on the page's own colour (no border, no chip), for a count over content such as `WordCountPill`. |
| `className`, other span attributes | | | Passed through (`role`, `aria-hidden`, transitions). |

## Used by

`WordCountPill` (floating), `TasksToolbar` (header total and tab counts), `TaskSection` (group counts), the Tags page's tag list. `formatCount` also gives Replace in Files its per-file match counts.

`formatCount(count, locale?)` is exported for text that isn't a badge; without a locale it uses the app's (`appLocale`).
