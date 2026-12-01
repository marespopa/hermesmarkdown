"use client";

import React, { useCallback, useDeferredValue, useMemo, useState } from "react";
import { useAtomValue } from "jotai";
import { useTranslations } from "next-intl";
import { atom_vaultDescriptor } from "@/app/atoms/vault-atoms";
import { HiOutlineSearch } from "react-icons/hi";
import BareInput from "@/app/components/Input/BareInput";
import { FIELD_SIDEBAR_CLASS } from "@/app/components/Input/field-styles";
import { useFileSystem } from "@/app/hooks/use-file-system";
import { usePins } from "@/app/hooks/use-pins";
import { useOpenSnapshotRow } from "@/app/hooks/use-vault-tree-snapshot";
import VaultFileTree from "../VaultFileTree";
import { fileCreateActions } from "../vault-tree/file-create-actions";
import { getEntryPath, type VaultFileTreeController } from "../vault-tree/tree-model";
import { compileFilesFilter, filterVault } from "./files-filter";
import SidebarSection from "./SidebarSection";

interface SidebarFilesProps {
  treeController: React.MutableRefObject<VaultFileTreeController | null>;
  activeFilePath: string | null;
  openHandle: (handle: FileSystemFileHandle, path?: string) => void;
  allFiles: any[];
  folderPaths: string[];
}

// The vault's files as a tree (drag to move, F2 — Return on macOS — to
// rename, right-click for actions, arrow keys to move through it). A note's
// or folder's right-click menu has Pin / Unpin, which adds it to (or removes
// it from) the vault's pins (usePins), listed in the
// sidebar's Pinned section. A Search field above the tree narrows it to the
// files whose vault path matches a regular expression (files-filter.ts), with
// every folder around them open; Escape clears it, ↓ or Enter moves into the tree.
export default function SidebarFiles({ treeController, activeFilePath, openHandle, allFiles, folderPaths }: SidebarFilesProps) {
  const t = useTranslations("shell");
  const { isPinned, togglePin } = usePins();
  // A row only the startup snapshot lists so far has no handle: by path.
  const openSnapshotRow = useOpenSnapshotRow(openHandle);
  const [query, setQuery] = useState("");
  // The field shows each keystroke at once; the tree follows a beat behind
  // (React renders the filtered tree in the background, dropping stale
  // passes), so typing stays smooth in a large vault.
  const deferredQuery = useDeferredValue(query);
  const filter = useMemo(() => compileFilesFilter(deferredQuery), [deferredQuery]);
  const shown = useMemo(
    () => (filter ? filterVault(allFiles, folderPaths, filter, (file) => getEntryPath(file) ?? file.name) : { files: allFiles, folderPaths }),
    [filter, allFiles, folderPaths],
  );
  const {
    vaultHandle, renameFile, deleteFile, trashItems, duplicateFile, moveItem, moveItems,
    createNewFile, createFolder, undoFileOperation, newFromFolderTemplate,
    removeLibraryFolder, unlockLibraryFolder, addLibraryFolder, isVaultSupported,
  } = useFileSystem();
  // Folders can be added beside a vault opened from disk.
  const vaultDescriptor = useAtomValue(atom_vaultDescriptor);
  const canAddLibraryFolder = isVaultSupported && vaultDescriptor?.kind === "local";

  const resolveFolderHandle = useCallback(async (path: string): Promise<any | null> => {
    if (!path) return vaultHandle;
    if (!vaultHandle) return null;
    let dir: any = vaultHandle;
    for (const segment of path.split("/")) {
      try {
        dir = await dir.getDirectoryHandle(segment);
      } catch {
        return null;
      }
    }
    return dir;
  }, [vaultHandle]);

  // The tree shows no root row, so the Files ⋯ menu creates at the vault's
  // root, named in place in the tree; a folder's own menu creates inside it.
  const createAtRoot = (kind: "file" | "folder") => {
    if (treeController.current) {
      treeController.current.startCreate(kind, "");
      return;
    }
    const create = kind === "file" ? createNewFile : createFolder;
    if (vaultHandle) void create(vaultHandle);
  };

  return (
    <SidebarSection
      title={t("files.title")}
      storageKey="Files"
      menu={fileCreateActions({
        newNote: () => createAtRoot("file"),
        newFolder: () => createAtRoot("folder"),
      }, t)}
    >
      <div className="relative mb-1">
        <HiOutlineSearch size={13} aria-hidden="true" className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-fg-faint" />
        <BareInput
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape" && query) {
              // Clears the search; a second Escape reaches the sidebar and hides it.
              event.preventDefault();
              event.stopPropagation();
              setQuery("");
            } else if (event.key === "ArrowDown" || event.key === "Enter") {
              event.preventDefault();
              treeController.current?.focus();
            }
          }}
          placeholder={t("files.search")}
          aria-label={t("files.searchLabel")}
          aria-invalid={filter && !filter.valid ? true : undefined}
          title={filter && !filter.valid ? t("files.invalidPattern") : t("files.searchHint")}
          spellCheck={false}
          className={`${FIELD_SIDEBAR_CLASS} w-full pl-7`}
        />
      </div>
      <VaultFileTree
        processedFiles={shown.files}
        activeFilePath={activeFilePath}
        openFile={(handle, path) => void (handle ? openHandle(handle, path) : path && openSnapshotRow(path))}
        renameFile={renameFile}
        deleteFile={deleteFile}
        trashItems={trashItems}
        duplicateFile={duplicateFile}
        undoFileOperation={undoFileOperation}
        controllerRef={treeController}
        isSearchActive={!!filter}
        highlightQuery=""
        treeView
        expandAll={!!filter}
        singleClickOpen
        folderPaths={shown.folderPaths}
        resolveFolderHandle={resolveFolderHandle}
        removeLibraryFolder={removeLibraryFolder}
        unlockLibraryFolder={unlockLibraryFolder}
        addLibraryFolder={canAddLibraryFolder ? addLibraryFolder : undefined}
        createNewFile={createNewFile}
        createFolder={createFolder}
        moveItem={moveItem}
        moveItems={moveItems}
        newFromFolderTemplate={newFromFolderTemplate}
        isPinned={(path, kind) => isPinned(kind === "folder" ? "folder" : "note", path)}
        togglePin={(path, kind) => void togglePin(kind === "folder" ? "folder" : "note", path)}
      />
    </SidebarSection>
  );
}
