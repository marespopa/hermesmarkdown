"use client";

import { useCallback } from "react";
import { useStore } from "jotai";
import toast from "react-hot-toast";
import { atom_vaultHandle, resolveFileHandleAtPath } from "@/app/atoms/vault-atoms";
import { atom_pendingScrollTarget } from "@/app/atoms/ui-atoms";
import { atom_templates, atom_templatesFolder } from "@/app/atoms/template-atoms";
import { writeFileContent } from "@/app/services/file-writer";
import { useDialog } from "../use-dialog";
import { useTemplateDialog } from "../use-template-dialog";
import { withRetry } from "./shared";
import { ensureVaultFolder } from "./unique-file";
import { useAskSaveFolder } from "./use-ask-save-folder";
import { useTemplateNotes } from "./use-template-notes";
import {
  matchTemplateForName,
  parseMissingLink,
  sanitizeTemplateFileName,
  type TemplateEntry,
} from "@/app/utils/templates/template-registry";
import { offsetToLineColumn, type ExpandedTemplate } from "@/app/utils/templates/template-tokens";
import { NEW_BOARD_MARKDOWN } from "@/app/utils/board/board-format";
import { appT } from "@/app/i18n/app-translator";

interface UseTemplateCreateProps {
  scanVault: (handle: FileSystemDirectoryHandle) => Promise<void>;
  indexVaultTags: (passedHandle?: FileSystemDirectoryHandle) => Promise<void>;
  openFile: (fileHandle: FileSystemFileHandle, providedPath?: string, force?: boolean) => Promise<void>;
}

// The body "New template…" starts from.
export const NEW_TEMPLATE_BODY = "# {{title}}\n\n{{cursor}}\n";

const BLANK_NOTE: ExpandedTemplate = { text: "\n", cursor: null };
const NEW_BOARD: ExpandedTemplate = { text: NEW_BOARD_MARKDOWN, cursor: null };
const joinPath = (folder: string, name: string) => (folder ? `${folder}/${name}` : name);

// Fresh handle for a vault path, or null when it doesn't exist.
export async function findExisting(vaultHandle: FileSystemDirectoryHandle, path: string) {
  try {
    return await resolveFileHandleAtPath(vaultHandle, path);
  } catch (err: any) {
    if (err?.name === "NotFoundError" || err?.name === "TypeMismatchError") return null;
    throw err;
  }
}

function reportCreateError(err: any) {
  console.warn("File System Error:", err?.message || err);
  const isInvalidState = err?.name === "InvalidStateError" || err?.message?.includes("state cached");
  toast.error(isInvalidState ? appT("files")("create.driveSyncing") : appT("files")("create.failed"));
}

// Note creation from links (a missing [[link]], the WikiLink dialog), with or
// without a template: the note goes in the link's folder when it has one,
// else the folder the user picks, and the link names it; a note of that name
// already there is opened (or linked) as it is, never duplicated or
// overwritten. Also "New template…", which creates a template file with a
// minimal body.
export function useTemplateCreate({ scanVault, indexVaultTags, openFile }: UseTemplateCreateProps) {
  const store = useStore();
  const dialog = useDialog();
  const { pickTemplate } = useTemplateDialog();
  const { readTemplate, instantiate } = useTemplateNotes();

  const askSaveFolder = useAskSaveFolder();

  // The folder a new note goes in: the one its name carries, else the one
  // the user picks (null = cancelled).
  const folderFor = useCallback(
    (parsed: { folder?: string | null; baseName: string }) =>
      parsed.folder != null ? Promise.resolve(parsed.folder) : askSaveFolder(`Save "${parsed.baseName}.md"`),
    [askSaveFolder],
  );

  // Writes `<folder>/<baseName>.md`, rescans, opens it and puts the caret at
  // `{{cursor}}`. A file already there is opened unchanged instead (what's
  // on disk wins) and `onExisting` is told its path. With `open: false`
  // nothing is opened. Resolves to the note's path and a fresh handle, or
  // null on error.
  const writeNewNote = useCallback(async (
    folder: string,
    baseName: string,
    expanded: ExpandedTemplate,
    { onExisting, open = true }: { onExisting?: (path: string) => void; open?: boolean } = {},
  ): Promise<{ path: string; handle: FileSystemFileHandle } | null> => {
    const vaultHandle = store.get(atom_vaultHandle);
    if (!vaultHandle) return null;
    const path = joinPath(folder, `${baseName}.md`);
    try {
      const existing = await findExisting(vaultHandle, path);
      if (existing) {
        if (open) await openFile(existing, path, true);
        onExisting?.(path);
        return { path, handle: existing };
      }
      const dir = await ensureVaultFolder(vaultHandle, folder);
      const handle = await withRetry(() => dir.getFileHandle(`${baseName}.md`, { create: true }));
      // Never a 0-byte file: Google Drive hangs syncing those.
      await withRetry(() => writeFileContent(handle, expanded.text || "\n"));
      await scanVault(vaultHandle);
      await indexVaultTags();
      if (open) {
        await openFile(handle, path, true);
        if (expanded.cursor !== null) {
          store.set(atom_pendingScrollTarget, { path, ...offsetToLineColumn(expanded.text, expanded.cursor) });
        }
      }
      toast.success(appT("files")("create.created", { path }));
      return { path, handle };
    } catch (err) {
      reportCreateError(err);
      return null;
    }
  }, [store, scanVault, indexVaultTags, openFile]);

  // Template text for a picked entry, or null (read failed: toast shown).
  const readOrReport = useCallback(async (entry: Parameters<typeof readTemplate>[0]) => {
    try {
      return await readTemplate(entry);
    } catch (err: any) {
      console.warn("Failed to read template:", err?.message || err);
      toast.error(appT("files")("create.templateReadFailed", { name: entry.name }));
      return null;
    }
  }, [readTemplate]);

  // Note text for a link-named note: blank, an empty board, or `entry`
  // expanded with the link's name as the title. null = cancelled.
  const linkedNoteText = useCallback(async (entry: TemplateEntry | "blank" | "board", title: string) => {
    if (entry === "blank") return BLANK_NOTE;
    if (entry === "board") return NEW_BOARD;
    const raw = await readOrReport(entry);
    if (raw === null) return null;
    return (await instantiate(raw, title, "Create"))?.expanded ?? null;
  }, [readOrReport, instantiate]);

  // Clicking a missing [[link]]: an existing note opens; otherwise the
  // template picker (with Blank note and Board; the template the name points to comes
  // first, highlighted), then the note is created and opened.
  const createNoteFromMissingLink = useCallback(async (link: string) => {
    const vaultHandle = store.get(atom_vaultHandle);
    const shown = link.split("|")[0].trim();
    if (!vaultHandle) {
      toast.error(appT("files")("create.notFound", { name: shown }));
      return;
    }
    const parsed = parseMissingLink(link);
    if (!parsed) {
      toast.error(appT("files")("create.badName", { name: shown }));
      return;
    }
    const folder = await folderFor(parsed);
    if (folder === null) return;
    const notePath = joinPath(folder, `${parsed.baseName}.md`);
    try {
      const existing = await findExisting(vaultHandle, notePath);
      if (existing) {
        await scanVault(vaultHandle);
        await openFile(existing, notePath, true);
        return;
      }
    } catch (err) {
      reportCreateError(err);
      return;
    }

    const display = joinPath(parsed.folder ?? "", parsed.baseName);
    const chosen = await pickTemplate({
      includeBlank: true,
      title: `New note: ${display}`,
      preselect: matchTemplateForName(link, store.get(atom_templates)),
    });
    if (!chosen) return;
    const expanded = await linkedNoteText(chosen, parsed.baseName);
    if (!expanded) return;
    await writeNewNote(folder, parsed.baseName, expanded);
  }, [store, folderFor, pickTemplate, linkedNoteText, writeNewNote, scanVault, openFile]);

  // A pack's "New template": asks the name, then `_templates/<name>.md` (in
  // `<pack>/` when given) with a minimal body. With `from`, no question: its
  // name and body (the template wizard, copying a built-in to change it). A
  // template with the same name (any case) in the same place is opened
  // unchanged instead. True once a template is open.
  const createTemplate = useCallback(async (pack?: string, from?: { name: string; body: string }): Promise<boolean> => {
    const vaultHandle = store.get(atom_vaultHandle);
    if (!vaultHandle) return false;
    const name = (from?.name ?? String((await dialog.prompt(appT("files")("templates.namePrompt"), "", appT("files")("create.newTemplate"))) ?? "")).trim();
    if (!name) return false;
    const baseName = sanitizeTemplateFileName(name).slice(0, -".md".length);
    const root = store.get(atom_templatesFolder).folder;
    const folder = pack ? `${root}/${pack}` : root;
    const openedExisting = (path: string) => toast.success(appT("files")("create.openedExistingTemplate", { path }));
    // The registry check catches `RFC` vs `rfc.md` on case-sensitive backends (OPFS).
    const indexed = store.get(atom_templates)
      .find((t) => (t.pack ?? "") === (pack ?? "") && t.name.toLowerCase() === baseName.toLowerCase());
    if (indexed) {
      try {
        const handle = await findExisting(vaultHandle, indexed.path);
        if (handle) {
          await openFile(handle, indexed.path, true);
          openedExisting(indexed.path);
          return true;
        }
      } catch (err) {
        reportCreateError(err);
        return false;
      }
      // A stale index entry falls through to the create.
    }
    return (await writeNewNote(folder, baseName, { text: from?.body ?? NEW_TEMPLATE_BODY, cursor: null }, {
      onExisting: openedExisting,
    })) !== null;
  }, [store, dialog, openFile, writeNewNote]);

  // The WikiLink dialog's "Create and link" (no `entry`) and "From
  // template", and `/board` ("board"): creates the linked note without
  // opening it and returns its link path (no `.md`), or null. A note of that
  // name already there is linked as it is.
  const createLinkedNote = useCallback(async (name: string, entry?: TemplateEntry | "board"): Promise<string | null> => {
    const vaultHandle = store.get(atom_vaultHandle);
    if (!vaultHandle) return null;
    const parsed = parseMissingLink(name);
    if (!parsed) {
      toast.error(appT("files")("create.badName", { name: name.trim() }));
      return null;
    }
    const folder = await folderFor(parsed);
    if (folder === null) return null;
    const path = joinPath(folder, `${parsed.baseName}.md`);
    try {
      if (await findExisting(vaultHandle, path)) {
        toast.success(appT("files")("create.linkedExisting", { path }));
        return path.replace(/\.md$/, "");
      }
    } catch (err) {
      reportCreateError(err);
      return null;
    }
    const expanded = await linkedNoteText(entry ?? "blank", parsed.baseName);
    if (!expanded) return null;
    const created = await writeNewNote(folder, parsed.baseName, expanded, { open: false });
    return created ? created.path.replace(/\.md$/, "") : null;
  }, [store, folderFor, linkedNoteText, writeNewNote]);

  const createWikiLinkFile = useCallback((name: string) => createLinkedNote(name), [createLinkedNote]);
  const createLinkedNoteFromTemplate = useCallback(
    (name: string, entry: TemplateEntry) => createLinkedNote(name, entry),
    [createLinkedNote],
  );
  // Not called now: the palette's `~` templates mode that used it was removed.
  // Asks the new note's name, then creates it from `entry` in the
  // name's own folder (else the one the user picks) and opens it. A note of that
  // name already there opens unchanged. Resolves to its path, or null.
  const createNoteFromTemplate = useCallback(async (entry: TemplateEntry): Promise<string | null> => {
    const name = await dialog.prompt(appT("files")("create.nameNewFile"), entry.name, appT("files")("create.newFromTemplate"));
    if (typeof name !== "string" || !name.trim()) return null;
    const parsed = parseMissingLink(name);
    if (!parsed) {
      toast.error(appT("files")("create.badName", { name: name.trim() }));
      return null;
    }
    const folder = await folderFor(parsed);
    if (folder === null) return null;
    const expanded = await linkedNoteText(entry, parsed.baseName);
    if (!expanded) return null;
    const created = await writeNewNote(folder, parsed.baseName, expanded);
    return created?.path ?? null;
  }, [dialog, folderFor, linkedNoteText, writeNewNote]);
  // `name` ends in `.board` (boardBaseName).
  const createLinkedBoard = useCallback((name: string) => createLinkedNote(name, "board"), [createLinkedNote]);

  return {
    writeNewNote,
    createNoteFromMissingLink,
    createTemplate,
    createWikiLinkFile,
    createLinkedNoteFromTemplate,
    createNoteFromTemplate,
    createLinkedBoard,
  };
}
