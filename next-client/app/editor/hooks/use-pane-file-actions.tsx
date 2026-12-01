import { useAtom, useAtomValue, useStore } from "jotai";
import { appT } from "@/app/i18n/app-translator";
import { useCallback } from "react";
import { PanelLeaf } from "@/app/types/workspace";
import {
  atom_openFiles,
  atom_closeTab,
  atom_liveHandles,
  atom_autosaveMode,
  atom_vaultHandle,
  atom_workspaceLayout,
  contentStore,
} from "@/app/atoms/atoms";
import { forgetClosedFiles } from "@/app/atoms/tab-limit";
import { useFileSystem } from "@/app/hooks/use-file-system";
import { showCopyToast, showErrorToast } from "@/app/components/Toastr";
import { TabContextMenuItem } from "../components/TabContextMenu";
import { useMaterializeDraft } from "./use-materialize-draft";
import { flushBoardWrite } from "@/app/utils/board/board-flush";

/** Copies a file's text (a note's Markdown, a code file's source) to the clipboard, with a toast either way. */
export async function copyContentToClipboard(content: string) {
  try {
    await navigator.clipboard.writeText(content);
    showCopyToast(appT("editor")("hooks.copied"));
  } catch (err) {
    console.error("Failed to copy:", err);
    showErrorToast(appT("editor")("hooks.copyFailed"));
  }
}

// Shared between the desktop pane toolbar and the mobile control rail so
// Save/Copy/Close behavior stays a single source of truth even though the
// two surfaces render completely different UI around it. The note's text is
// read when an action runs, not subscribed: a subscription would re-render
// every caller (the editor page, its commands) on each keystroke.
export function usePaneFileActions(leaf: PanelLeaf | null) {
  const filePath = leaf?.activeFilePath || "draft";
  const store = useStore();
  const textOf = useCallback(() => store.get(atom_openFiles)[filePath]?.content ?? "", [store, filePath]);
  const [, closeTab] = useAtom(atom_closeTab);
  const vaultHandle = useAtomValue(atom_vaultHandle);
  const liveHandle = useAtomValue(atom_liveHandles(filePath));
  const { saveFile, exportFile, scanVault, indexVaultTags } = useFileSystem();
  const materializeDraft = useMaterializeDraft({ scanVault, indexVaultTags });

  const handleExport = useCallback(async () => {
    const content = textOf();
    if (!content.trim()) return;
    const fileState = store.get(atom_openFiles)[filePath];
    const fileName = fileState?.fileName || appT("editor")("hooks.untitled");
    if (liveHandle) {
      const success = await saveFile(content, liveHandle, 0, false, filePath);
      if (success) return;
    }
    await exportFile(content, fileName);
  }, [textOf, store, filePath, liveHandle, saveFile, exportFile]);

  const handleSave = useCallback(async () => {
    // A board's pending stroke goes into the store first; read from there.
    flushBoardWrite(filePath);
    const saved = textOf();
    if (!saved.trim()) return;

    // Save in place if we already have a live handle.
    if (liveHandle) {
      await saveFile(saved, liveHandle, 0, false, filePath);
      return;
    }

    // Real file that lost its handle (e.g. after reload, before vault rebind).
    // Walk the vault to recover the handle before falling back to "save as".
    if (filePath !== "draft" && vaultHandle) {
      try {
        const parts = filePath.split("/");
        let current: FileSystemDirectoryHandle = vaultHandle;
        for (let i = 0; i < parts.length - 1; i++) {
          current = await current.getDirectoryHandle(parts[i]);
        }
        const recovered = await current.getFileHandle(parts[parts.length - 1]);
        await saveFile(saved, recovered, 0, false, filePath);
        return;
      } catch {
        // Couldn't recover — fall through to the draft/save-as path below.
      }
    }

    // Draft saved to the vault for the first time → the folder the user picks, named from its first line.
    if (vaultHandle) {
      await materializeDraft(leaf?.id);
      return;
    }

    // No vault → download.
    await handleExport();
  }, [textOf, liveHandle, filePath, vaultHandle, saveFile, materializeDraft, leaf?.id, handleExport]);

  const handleCopy = useCallback(() => copyContentToClipboard(textOf()), [textOf]);

  const closeTabWithAutosave = useCallback(async (path: string) => {
    if (!leaf) return;
    flushBoardWrite(path);
    const autosaveMode = contentStore.get(atom_autosaveMode);
    if (autosaveMode !== "manual") {
      const fileState = contentStore.get(atom_openFiles)[path];
      const tabHandle = contentStore.get(atom_liveHandles(path));
      if (fileState && fileState.content !== fileState.lastSavedContent && tabHandle) {
        // Fire and forget so we don't block tab closing if the file system is locked (e.g. cloud sync retries).
        // Once saved, the closed note's cached text is dropped like any clean close.
        void Promise.resolve(saveFile(fileState.content, tabHandle, 0, true, path)).then(() => {
          contentStore.set(atom_openFiles, (prev) =>
            forgetClosedFiles(prev, contentStore.get(atom_workspaceLayout).rootContainer, [path]));
        });
      }
    }
    closeTab({ paneId: leaf.id, filePath: path });
  }, [closeTab, leaf, saveFile]);

  const buildTabMenuItems = useCallback((targetPath: string): TabContextMenuItem[] => {
    const others = (leaf?.openFilePaths || []).filter((p) => p !== targetPath);
    return [
      { label: appT("editor")("hooks.close"), onClick: () => { void closeTabWithAutosave(targetPath); } },
      { label: appT("editor")("hooks.closeOthers"), disabled: others.length === 0, onClick: () => { for (const p of others) void closeTabWithAutosave(p); } },
      { label: appT("editor")("hooks.closeAll"), onClick: () => { for (const p of [...(leaf?.openFilePaths || [])]) void closeTabWithAutosave(p); } },
    ];
  }, [leaf, closeTabWithAutosave]);

  return { filePath, handleSave, handleExport, handleCopy, closeTabWithAutosave, buildTabMenuItems };
}
