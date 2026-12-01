# German localization — step 3 (the app)

## Context
Steps 1–2 (`german-localization.md`) shipped the foundation, the German home page, the legal pages and the site switcher. Step 3 translates the app (`/editor`): about 110 component files, the palette and its commands, about 75 files that raise toasts, dialogs and date formats. It's too big for one change, so it lands surface by surface, each one complete (strings, tests, lint rule, docs) before the next. The German copy stays a draft behind `GERMAN_PUBLISHED` until a native speaker reviews it.

## Decisions
- **The app follows the saved pick** (`atom_locale`), as English-only pages already do (`chromeLocale`). With nothing saved ("auto") the app is English; once German is published, "auto" may follow the browser, as the site's prompt does.
- **One provider for the whole site.** The palette, `AppCommands` and `SettingsCommands` are global (`MainPage`), so the app's messages sit in `CustomProviders` next to `common`, not in an editor-only provider.
- **Bundle:** English app messages ship with the layout. German ones are a separate chunk (`loadAppMessages`), fetched once the reader's language is German (so on `/de` before the app is opened) and cached for the session (`useAppMessages`). If the fetch fails the app stays English. Revisit the English cost once the app surfaces grow: editor-only namespaces could move to a chunk loaded by `/editor`.
- **No hydration mismatch:** the server knows no saved pick, so hydration renders as the server did and the pick applies right after (`useHydrated` in `CustomProviders`).
- **Palette search in both languages:** a translated command's keywords also carry its English label (`withEnglishLabel`, `app/i18n/english.ts`). The English keyword lists stay as they are.
- **Names stay names:** fonts (Geist Mono, Quattro), palettes (Quartz, Nord), providers (Claude, Ollama), Markdown, Vault, Frontmatter, Tab.
- **Docs stay English.** Links into `/documentation` are marked "(Englisch)" in German.

## Surfaces
| # | Surface | Namespace | Status |
|---|---|---|---|
| 3a | Foundation: app messages in `CustomProviders`, `useAppMessages`, `useChooseLocale` | — | done |
| 3a | Settings page (all sections), theme palette descriptions, Settings → General → Language, settings palette commands, `Language: …` commands | `settings`, `common.theme` | done |
| 3b | Command palette UI (field, empty states, status lines, footer chips, rows, pins, error toasts), `AppCommands`, `SearchPill`'s label, `runPageCommand`'s fallback toast | `palette` | done |
| 3c | Editor shell: sidebar, Pinned, Files tree and its menus and columns, vault dialogs, menus and access gate, `FolderPopover`, emoji picker, folder prompt, recovery banner, empty pane, corner buttons, `ShellPage`, mobile bar and drawers, skeletons, shell / pin / vault commands | `shell` | done |
| 3d-1 | Editor surface components: pane title and save state, WikiLink / task / link / conflict / PDF export / document check / source / image / Mermaid / token cost / draft dialogs, selection toolbar and Turn into, date picker (Intl month and weekday names), search field, PDF / image / Mermaid viewers, private veil, template strip and pills, `markdown-editor/` | `editor` | done |
| 3d-2 | The editor's palette commands and note menus: `editor-commands/*` (document, vault, storage, task views, AI, privacy), `use-note-menu-items`, the hooks' toasts and confirms (`use-pane-file-actions`, exports, boards, drafts) | `editor` | done |
| 3d-3 | CodeMirror widgets and panels (`codemirror/`: slash commands and menu, table menus and handles, find and replace, live markers, tag pills, embeds, problems): plain modules, so they need a translator outside React, e.g. one set from `CustomProviders` and read when a widget draws, with a reconfigure on language change | `editor` | done (`appT`, `appLanguageChanged`) |
| 3e | Pages: Tasks (lists, board, toolbar, rows, status ring), Templates, Trash, Tags, All Files, Replace in Files (page, form, rows, its toasts), boards (error screen; Excalidraw's own UI through `langCode`) | `pages` | done |
| 3f | AI companion (panel, composer, thread, messages, proposal review, trash card, turn summary, slash and mention menus, chips, tool activity lines and details, chat errors), `beautifyAIError` and `callAI`'s status and errors. Transforms were done with the editor's commands (3d-2). Prompts to the model stay English | `ai` | done |
| 3g | Toasts and dialogs raised from plain modules (`.ts` services and hooks): the file-system hooks (create, rename, move, delete, duplicate, save, open, undo, sync, restore, archive, library folders, browser vaults, templates and packs, folder templates), vault indexing, pins, the undo toast's button, the shared dialog's defaults (`GlobalDialog`). All through `appT("files")`; undo labels are stored in English and shown translated | `files` | done |
| 3h | Dates and numbers: counts (`CountBadge`, `formatCount`) with the language's separators, the word count pill, German task dates through `Intl` ("Mo., 19. Okt."), prices in the Token cost dialog (`formatUsd(amount, locale)`, `TokenCostTable inApp`). File dates and relative times already used the locale. Text written into notes stays as it was: the calculator's and formula results keep the dot decimals the user types, and date shortcodes and template tokens (`{day}`, `dddd`) stay English, so the same template gives the same file names in any language | — | done |
| 3i | Keyboard shortcuts overlay (labels, tabs, page names, words in key captions), first-run hint toast (done with the editor's hooks in 3d-2). Off the Mac, key names follow the language: `formatShortcut` and `localizeKeys` write Strg and Umschalt in German, everywhere a shortcut is shown | `shell` | done |

Each surface: move literals to `messages/{en,de}/<namespace>.json`, add the folder to the `react/jsx-no-literals` list in `eslint.config.mjs`, render its tests through `renderWithIntl`, add a German test where behaviour depends on language, update the component docs.

## Verification
No local build or tests unless asked (memory rule); CI runs `tsc`, lint and Vitest, including the key-parity test. Manual check by the user: pick Deutsch in Settings → General → Language; Settings and its palette commands switch at once with no reload; reload `/editor` (German after hydration, no console hydration warning); search the palette for "Word Wrap" and "Zeilenumbruch"; nothing clipped at 375 px.
