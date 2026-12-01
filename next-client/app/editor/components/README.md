# Editor Components

Index of the editor UI. Each component has a sibling `<Name>.md` (a token-lean doc: state, storage, network, usage, props).

- State lives in Jotai atoms (`app/atoms/*`). Persisted preferences use `atomWithStorage` (`localStorage`), and vault handles live in IndexedDB (`app/services/idb.ts`).
- Notes are plain files accessed through the File System Access API (`useFileSystem`). Only the opt-in AI (`/api/ai`) reaches the network.
- Commands register with the palette through `useRegisterCommand` (see `editor-commands/README.md`).

| Component | Role |
|---|---|
| [companion/](companion/README.md) | The AI companion: a panel on the trailing edge that streams, reads the vault, edits notes and code files, and undoes a whole turn at once. |
| [ai-chat/](ai-chat/README.md) | Shared AI building blocks the companion uses: @mention and model hooks, the note tools, mention menu, context chips. |
| [CalloutTypeMenu](CalloutTypeMenu.md) | Dropdown of callout types, opened right after inserting a callout from the slash menu; picking one rewrites `[!type]`. |
| [ConflictDialog](ConflictDialog.md) | Resolves an on-disk change to the open file by reloading from disk, keeping the current text, or merging manually (conflict markers, with per-side resolution). |
| [PageOnlyPeek](PageOnlyPeek.md) | The way out of Focus on a touch screen: a tap on the very top edge brings the top-right row back for a few seconds. |
| [CornerButton](CornerButton.md) | The one button of the window's top-right row (editor corner and page title bars): a tinted rounded square with an icon and a tooltip; a link with `href`. |
| [SettingsButton](SettingsButton.md) | The pill button that opens Settings, just before the search pill in the window's top-right corner (editor and page title bars, desktop). |
| [PageOnlyToggleButton](PageOnlyToggleButton.md) | The pressed-state pill button that leaves Focus; in the top-right row only while the mode is on. |
| [TypewriterSound](TypewriterSound.md) | Headless: a synthesised typewriter click for each key typed in a note, switched in Settings → Editor → Writing. |
| [DocumentCheckDialog](DocumentCheckDialog.md) | The palette's Check document: broken links, missing images and skipped headings in the open note, each with a Fix button. |
| [DraftImportDialog](DraftImportDialog.md) | Confirms before an imported file replaces a non-empty draft. |
| [CreateVaultSubSteps](CreateVaultSubSteps.md) | Presentational steps for vault creation: a name input with validation, a parent-folder picker, and an "installing" spinner. |
| [DatePickerCallout](DatePickerCallout.md) | Calendar dialog for picking or replacing a date in the editor, with keyboard navigation and quick relative actions. |
| [EditorCommands](EditorCommands.md) | Registers the editor command-palette entries (renders nothing). |
| [BlockTypeMenu](BlockTypeMenu.md) | The selection toolbar's "Turn into" dropdown: shows the line's block type and turns selected lines into text, a heading, a list, a to-do or a quote. |
| [BrowserVaultDialog](BrowserVaultDialog.md) | Create, reopen, or delete vaults stored in browser storage (Safari, Firefox, mobile). |
| [RecentVaultsDialog](RecentVaultsDialog.md) | Open, reorder, pin or remove recent vaults; only pinned ones are listed in the Vault menu, and they never age out. |
| [ImageDialog](ImageDialog.md) | Lightbox for note images; resolves vault-relative paths locally. |
| [LinkPill](LinkPill.md) | Floating pill over a Markdown or wiki link in the editor, offering open and edit (label and URL). |
| [MarkdownEditor](MarkdownEditor.md) | CodeMirror 6 Markdown editor with inline pills, callouts, slash templates, and folding. |
| [markdown-editor/](markdown-editor/README.md) | `MarkdownEditor` render pieces: floating pills, link dialog, fold chevrons. |
| [MermaidDialog](MermaidDialog.md) | Full-size viewer for a Mermaid diagram, rendered locally with `mermaid` (`securityLevel: "strict"`), in a `MermaidViewer`. |
| [MermaidViewer](MermaidViewer.md) | A rendered diagram with zoom, fit, drag-to-pan and SVG download; used by `MermaidDialog`. |
| [MobileFileIndicator](MobileFileIndicator.md) | Compact mobile header chip showing the active file name and its save state, with menu, save, command palette, AI chat and outline shortcuts. |
| [MobileDrawer/](MobileDrawer/README.md) | The phone's left (Files) and right (Outline & metrics) drawers, and the edge swipes that open them. |
| [NewVaultDialog](NewVaultDialog.md) | Dialog that creates a new local vault folder, using `CreateVaultSubSteps` to name it and pick a parent folder. |
| [board/](board/README.md) | Boards: Markdown notes holding an Excalidraw scene, shown as a canvas (`BoardViewLoader` → lazy `BoardView`, `BoardError`). |
| [PaneLeaf](PaneLeaf.md) | One workspace pane: its quiet title header, the drop layer, and the active file's editor or read-only preview (behind `PrivateNoteGate`). |
| [PdfViewerLoader](PdfViewerLoader.md) | What PaneLeaf renders for an open `.pdf`: loads the PDF viewer, and PDF.js behind it, in their own chunk on the first PDF. |
| [PdfViewer](PdfViewer.md) | An opened PDF, read-only: pages in one scrolling column fitted to the pane, the page in view, zoom (bar and Ctrl/Cmd +, −, 0), and messages for password-protected or unreadable files. |
| [PdfPage](PdfPage.md) | One PDF page: a sheet sized before it draws, drawn by PDF.js once near the view, with selectable text. |
| [PrivateNoteGate](PrivateNoteGate.md) | Wraps a pane's editor: shows `PrivateNoteVeil` instead of mounting it until a private note is revealed (per note or for the session). |
| [PrivateNoteVeil](PrivateNoteVeil.md) | The veil over a private note: lock, title, **Show note** and **Show all private notes this session**. |
| [PaneEmptyState](PaneEmptyState.md) | Empty-pane actions: new file (blank draft), open note or file, vault actions. |
| [PaneToolbarButton](PaneToolbarButton.md) | Icon-only toolbar button with a tooltip. |
| [PinIconPopover](PinIconPopover.md) | A pinned row's emoji picker (the sidebar's Pinned section): search the local emoji index, paste one, Remove Icon; closes once the icon is written. |
| [FolderPopover](FolderPopover.md) | A breadcrumb folder's notes and subfolders, under the pane title: step in and up, search everything below it (virtualized past 200 rows), open a note, New File / New Folder (header buttons) named in place, Show in Files; at the vault's root, a Vault ▸ submenu with the vault switcher and Close Vault. `folder-listing.ts` lists and searches a folder. |
| [PaneTitle](PaneTitle.md) | The pane's header, in place of a toolbar: the note's folder breadcrumb (each folder opens a `FolderPopover`), its name and a save dot, at the top left; a click on the name (or a right-click) opens the note's menu, whose Rename renames it in place. `save-state.tsx` holds the save-state dot, icon and labels it shares with the mobile file bar. |
| [PdfExport](PdfExport.md) | Mounts **Export as PDF** (palette and More menu): the focused note rendered with its `pdf_*` page setup, shown in the export dialog, and printed through the browser's dialog, on the device; also **Export as HTML**, a standalone `.html` download. |
| [PdfExportDialog](PdfExportDialog.md) | The export dialog: the note's page setup beside a preview of its pages; Save as PDF… opens the print dialog. |
| [RenderedBlockSourceDialog](RenderedBlockSourceDialog.md) | Source editor with live preview for an inline-rendered Mermaid diagram or math block; Save writes the body back as one undo step. |
| [SectionHeader](SectionHeader.md) | Collapsible section header with a title, a chevron toggle, and an optional trailing action. |
| [SelectionToolbar](SelectionToolbar.md) | Floating toolbar on a text selection, desktop and mobile: Turn into menu, Bold, Italic, Link, and Ask AI when AI is configured. |
| [TabContextMenu](TabContextMenu.md) | The app's pop-up menu (tab, toolbar More, sidebar ⋯, Tasks page): at a point or right-aligned under a button, clamped to the viewport, arrow-key navigation. `menu-classes.ts` holds the shared menu look, also used by the file tree's `TreeContextMenu`. |
| [EmptyNoteTemplates](EmptyNoteTemplates.md) | Quick-start template pills under the first line of an empty note. |
| [TemplateStrip](TemplateStrip.md) | Line at the top of a template note: field count, Add field, lint warnings. |
| [TaskDialog](TaskDialog.md) | Form for building a task line (title, status, priority, due date, tags). |
| [UnifiedSearchInput](UnifiedSearchInput.md) | Search field that turns `#tag` entries into removable tag chips alongside free text, with tag autocomplete. |
| [EditorSkeleton](EditorSkeleton.md) | Shown while the saved vault loads: the editor's outline (sidebar, tab pills, the note's text column); on an /editor sub-page, that page's outline (RouteSkeletons). |
| [RouteSkeletons](RouteSkeletons.md) | Loading outlines of the /editor sub-pages (Templates, Tasks, All Files, Trash, Settings), chosen by path for EditorSkeleton. |
| [VaultAccessGate](VaultAccessGate.md) | Wraps every /editor route: restores the saved vault on load and keeps the route hidden until it is readable, with the Restore Access prompt when needed. |
| [VaultPendingOverlay](VaultPendingOverlay.md) | Prompt shown after reload when the stored vault handle needs the user to grant permission again. |
| [VaultActionButtons](VaultActionButtons.md) | Open / Create Vault buttons, shown where no vault is open. |
| [VaultFileTree](VaultFileTree.md) | Virtualized file list or folder tree for the vault, with search highlighting, inline rename, a row action menu, and drag-and-drop moves. |
| [vault-tree/](vault-tree/README.md) | `VaultFileTree` building blocks: tree model, `FileRow`, `FolderRow`, `TreeNodes`. |
| [FolderPrompt](FolderPrompt.md) | The only first-run question, asked late: once a draft has text and no vault is open, a quiet bottom bar offers Choose Folder… (or Keep Files in This Browser) and Not Now. |
| [WikiLinkDialog](WikiLinkDialog.md) | Picks or creates a `[[WikiLink]]` target, with substring-matched suggestions from vault file metadata. |
| [EditorShell](EditorShell.md) | The frame of every /editor route: hosts the sidebar (a plain panel that takes room), sets `--content-left`, owns the sidebar shortcuts and the vault dialogs, shows the open vault's pins (`useVaultPins`) and mounts `PinCommands`. |
| [RecoveryBanner](RecoveryBanner.md) | The line above the editor while notes can't be saved (vault access lost, vault folder missing, storage full or nearly full) or the note is very large; offers Export note as .md and a fix. |
| [ActiveFileIndexer](ActiveFileIndexer.md) | Re-indexes the active note a second after its text changes; mounted once by EditorShell so typing re-renders only it. |
| [DocumentationLink](DocumentationLink.md) | The compact Documentation icon immediately before the SearchPill in editor and page headers. |
| [SearchPill](SearchPill.md) | The command palette's search button, in the toolbar and every page's title bar: the app's main way in. |
| [ShellPage](ShellPage.md) | The frame of every /editor page (Tasks, Templates, Trash, All Files, Settings): a title bar and the page, beside the open sidebar. |
| [PageHelpLink](PageHelpLink.md) | The (?) in a page's title bar: a link to its section of the documentation. |
| [WorkspaceSidebar](WorkspaceSidebar.md) | The window's sidebar (desktop), the same on every /editor route and only the library: the vault switcher, New note, Pinned and Files; hideable and resizable. |
| [sidebar/](sidebar/README.md) | `WorkspaceSidebar`'s parts and its navigation hook. |

## Language
The editor's frame speaks the app's language through the `shell` messages (`messages/<locale>/shell.json`): the sidebar, the Files tree, the mobile drawers and bar, the vault dialogs and menus (`BrowserVaultDialog`, `RecentVaultsDialog`, `CreateVaultSubSteps`, `useVaultMenuItems`, `VaultPendingOverlay`, `VaultAccessGate`), `FolderPopover`, `PinIconPopover`, `FolderPrompt`, `RecoveryBanner`, `PaneEmptyState`, the corner buttons, `ShellPage`, the route skeletons and the shell's palette commands (`ShellCommands`, `PinCommands`, `SwitchVaultCommands`, each also found by its English name). These files lint with `react/jsx-no-literals` (listed in `eslint.config.mjs`). The editor surface's React components speak it through the `editor` messages (`messages/<locale>/editor.json`): the pane title and save dot (`save-state.tsx` keeps only icons and colours; each state's name is `editor.save.<state>`), the WikiLink, task, link, conflict, PDF export, document check, rendered-block source, image, Mermaid, token cost and draft dialogs, the selection toolbar and its Turn into menu, the date picker (month and weekday names from `Intl` in the app's language), the search field, the PDF, image and Mermaid viewers, the private-file veil, the template strip and pills, and `markdown-editor/` (outline, pills, Vim status, external changes, fold chevrons). These files lint with `react/jsx-no-literals`. Still English: the editor's palette commands and note menus (`editor-commands/`, `use-note-menu-items`), the CodeMirror widgets (`codemirror/`: slash menu, table menus, find and replace, live markers), and messages built in plain modules (template warnings, document-check problems). Callout types (`note`, `warning`, …) are Markdown syntax and stay as written.

## Outside this directory

| Component | Role |
|---|---|
| [FontPicker](../settings/components/FontPicker.md) | Font card grid with a live preview. |
| [SettingControls](../settings/components/SettingControls.md) | `SettingGroup`, `SettingItem`, `SegmentedControl`, and `SelectControl` primitives. |
| [SettingsCommands](../settings/components/SettingsCommands.md) | Registers the settings commands in the palette. |
| [TasksList](../tasks/components/TasksList.md) | Vault-wide task list with filters, grouping, and write-back. |
