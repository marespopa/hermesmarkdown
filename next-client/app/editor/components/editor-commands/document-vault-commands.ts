import type { Command } from "@/app/components/CommandPalette/CommandPaletteContext";
import { vaultDisplayName } from "@/app/atoms/vault-atoms";
import { libraryMounts } from "@/app/services/library-roots";
import { formatShortcut } from "@/app/utils/platform";
import type { EditorCommandContext } from "./use-editor-command-context";

export function buildDocumentVaultCommandGroups(context: EditorCommandContext) {
  const {
    addLibraryFolder,
    removeLibraryFolder,
    isVaultSupported,
    activeFileHandle,
    activeFileBusy,
    activeFilePath,
    activeLeaf,
    boardMarkdownPaths,
    closeVault,
    activeIsBoard,
    convertBoardToNote,
    createBoard,
    createFolder,
    createTemplate,
    newFromFolderTemplate,
    deleteFile,
    dialog,
    duplicateFile,
    handleCopy,
    pinnedNotePaths,
    moveItem,
    onExport,
    onImport,
    onNewFile,
    onRefreshVault,
    onSave,
    openVault,
    renameFile,
    setNewVaultFlowOpen,
    toggleBoardMarkdown,
    toggleNotePin,
    vaultDescriptor,
    vaultHandle,
    t,
  } = context;

  const lifecycle: Command[] = [
    {
      id: "save-file",
      label: t("commands.save"),
      shortcut: formatShortcut("S"),
      keywords: "save write",
      action: onSave,
    },
    {
      id: "new-file",
      label: t("commands.newFile"),
      keywords: "create note draft new file",
      action: onNewFile,
    },
    ...(vaultHandle
      ? [{
          id: "new-board",
          label: t("commands.newBoard"),
          category: "Vault" as const,
          keywords: "board canvas drawing sketch whiteboard excalidraw draw diagram",
          action: () => { void createBoard(); },
        }]
      : []),
    ...(vaultHandle
      ? [{
          id: "insert-template",
          label: t("commands.insertTemplate"),
          category: "Vault" as const,
          keywords: "template insert apply selection wrap",
          closeFirst: true,
          // The active editor's template picker; selected text fills {{selection}}.
          action: () => { document.dispatchEvent(new CustomEvent("hermes:insert-vault-template")); },
        },
        {
          id: "save-as-template",
          label: t("commands.saveAsTemplate"),
          category: "Vault" as const,
          keywords: "template save create from note preset",
          closeFirst: true,
          // The active note's text becomes _templates/<name>.md.
          action: () => { document.dispatchEvent(new CustomEvent("hermes:save-as-template")); },
        },
        {
          id: "new-template",
          label: t("commands.newTemplate"),
          category: "Vault" as const,
          keywords: "create template add template new template wizard folder template make your own",
          // The template wizard: a note or folder template, blank, from a
          // built-in example or from a vault folder (use-template-wizard.ts).
          action: () => { void createTemplate(); },
        },
        {
          id: "new-from-folder-template",
          label: t("commands.newFromFolderTemplate"),
          category: "Vault" as const,
          keywords: "folder template scaffold structure project new folder from template copy",
          // Pick a folder template (_templates/<F>/ with scaffold: true in its
          // README.md, or a built-in one) and a destination; copies it into a
          // new folder.
          action: () => { void newFromFolderTemplate(); },
        }]
      : []),
    {
      id: "export-file",
      label: t("commands.exportMarkdown"),
      keywords: "export download save copy md file note",
      action: onExport,
    },
    {
      id: "import-file",
      label: t("commands.openFromDisk"),
      category: "Vault",
      // Opens a Markdown or text file from the device as a draft; Import
      // Files into Vault… (vault-storage-commands) copies files in instead.
      keywords: "open import upload markdown text file device draft",
      action: onImport,
    },
  ];

  const fileOperations: Command[] = [
    ...(activeFilePath && activeIsBoard
      ? [{
          id: "toggle-board-markdown",
          label: boardMarkdownPaths.has(activeFilePath) ? t("commands.openAsBoard") : t("commands.boardAsMarkdown"),
          category: "Document" as const,
          keywords: "board markdown raw source json repair edit",
          action: () => toggleBoardMarkdown(activeFilePath),
        }, {
          // The way back to a plain note: takes the drawing and the board
          // frontmatter out (asking first when there is a drawing).
          id: "convert-board-to-note",
          label: t("commands.convertBoard"),
          category: "Document" as const,
          keywords: "board note markdown plain text back undo remove drawing turn into md",
          action: () => { void convertBoardToNote(activeFilePath); },
        }]
      : []),
    ...(activeFileHandle
      ? [{
          id: "duplicate-current-file",
          label: t("commands.duplicateFile"),
          category: "Document" as const,
          keywords: "copy clone note file current",
          action: () => duplicateFile(activeFileHandle),
        }]
      : []),
    ...(activeFileHandle && vaultHandle
      ? [{
          id: "move-current-file",
          label: t("commands.moveFile"),
          category: "Document" as const,
          keywords: "relocate folder note file current",
          action: async () => {
            const directories: FileSystemDirectoryHandle[] = [];
            for await (const entry of (vaultHandle as any).values()) {
              if (entry.kind === "directory" && !entry.name.startsWith(".")) directories.push(entry);
            }
            directories.sort((a, b) => a.name.localeCompare(b.name));
            const destination = await dialog.select(
              t("commands.chooseDestination"),
              [
                { label: t("commands.vaultRoot", { name: vaultDisplayName(vaultDescriptor, vaultHandle.name) }), value: "__root__" },
                ...directories.map((directory) => ({ label: directory.name, value: directory.name })),
              ],
              t("commands.moveFileTitle"),
            );
            if (!destination) return;
            const target = destination === "__root__"
              ? vaultHandle
              : directories.find((directory) => directory.name === destination);
            if (target) await moveItem(activeFileHandle, target);
          },
        }]
      : []),
  ];

  const vaultActions: Command[] = [
    ...(vaultHandle && activeFileHandle && activeFilePath
      ? [{
          id: "toggle-note-pin",
          label: pinnedNotePaths.includes(activeFilePath) ? t("commands.unpinFile") : t("commands.pinFile"),
          keywords: "pin unpin pinned favorite top palette files",
          action: () => toggleNotePin(activeFilePath),
        }]
      : []),
    ...(vaultHandle
      ? [{
          id: "close-vault",
          label: t("commands.closeVault"),
          keywords: "disconnect vault switch exit",
          action: async () => {
            const confirmed = await dialog.confirm(
              t("commands.closeVaultBody"),
              t("commands.closeVaultTitle"),
              t("commands.closeVault"),
              t("commands.cancel"),
            );
            if (confirmed) closeVault();
          },
        }]
      : []),
    ...(activeLeaf && activeLeaf.openFilePaths.length > 0
      ? [{
          id: "copy-markdown",
          label: t("commands.copyContents"),
          // Any open file: a note's Markdown, a code file's source.
          keywords: "copy clipboard content markdown text code source",
          action: () => { void handleCopy(); },
        }]
      : []),
    ...(activeFileHandle
      ? [{
          id: "rename-current-file",
          label: t("commands.renameFile"),
          keywords: "rename move note file current title",
          disabledReason: activeFileBusy ? t("commands.fileBusy") : undefined,
          action: () => renameFile(activeFileHandle, undefined, activeFilePath ?? undefined),
        }]
      : []),
    ...(activeFileHandle
      ? [{
          id: "delete-current-file",
          label: t("commands.deleteFile"),
          keywords: "delete remove trash note file current",
          disabledReason: activeFileBusy ? t("commands.fileBusy") : undefined,
          action: () => deleteFile(activeFileHandle, activeFilePath),
        }]
      : []),
    ...(vaultHandle && onRefreshVault
      ? [{
          id: "refresh-vault",
          label: t("commands.refreshVault"),
          keywords: "rescan reload vault files",
          action: () => onRefreshVault(),
        }]
      : []),
    {
      id: "create-new-vault",
      label: t("commands.createVault"),
      keywords: "vault new folder",
      // Asks disk or browser where both work (NewVaultDialog).
      action: () => setNewVaultFlowOpen(true),
    },
    {
      id: "open-vault",
      label: t("commands.openVault"),
      keywords: "vault folder",
      action: () => openVault(),
    },
    // A library: other disk folders opened beside the vault's own, searched
    // and listed with it (services/library-roots.ts).
    ...(vaultHandle && isVaultSupported && vaultDescriptor?.kind === "local"
      ? [{
          id: "add-library-folder",
          label: t("commands.addLibraryFolder"),
          keywords: "vault folder open another second multiple library mount",
          action: () => void addLibraryFolder(),
        }]
      : []),
    ...libraryMounts(vaultHandle).map((mount) => ({
      id: `remove-library-folder:${mount.name}`,
      label: t("commands.removeLibraryFolder", { name: mount.name }),
      keywords: "library folder close unmount",
      action: () => void removeLibraryFolder(mount.name),
    })),
    ...(vaultHandle
      ? [{
          id: "new-folder",
          label: t("commands.newFolder"),
          keywords: "create directory",
          action: createFolder,
        }]
      : []),
  ];

  return { lifecycle, fileOperations, vaultActions };
}
