"use client";

import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { useCallback } from "react";
import toast from "react-hot-toast";
import {
  atom_vaultHandle,
  atom_currentDirectoryHandle,
  atom_vaultFolderPaths,
} from "@/app/atoms/atoms";
import { atom_vaultName } from "@/app/atoms/vault-atoms";
import { useDialog } from "../use-dialog";
import { withRetry } from "./shared";
import { createUniqueFile } from "./unique-file";
import { uniqueFolderName } from "./directory-ops";
import { writeFileContent } from "@/app/services/file-writer";
import { appT } from "@/app/i18n/app-translator";

interface UseCreateItemProps {
  scanVault: (handle: FileSystemDirectoryHandle) => Promise<void>;
  indexVaultTags: (passedHandle?: FileSystemDirectoryHandle) => Promise<void>;
  openFile: (fileHandle: FileSystemFileHandle, providedPath?: string, force?: boolean) => Promise<void>;
}

interface VaultDirectory {
  handle: FileSystemDirectoryHandle;
  path: string;
}

const NEW_FOLDER_VALUE = "__new_folder__";
const ROOT_VALUE = "__root__";

export function useCreateItem({ scanVault, indexVaultTags, openFile }: UseCreateItemProps) {
  const [vaultHandle] = useAtom(atom_vaultHandle);
  const vaultName = useAtomValue(atom_vaultName);
  const [currentDirectoryHandle] = useAtom(atom_currentDirectoryHandle);
  const setVaultFolderPaths = useSetAtom(atom_vaultFolderPaths);
  const dialog = useDialog();

  const listVaultDirectories = useCallback(async () => {
    if (!vaultHandle) return null;

    const directories: VaultDirectory[] = [];
    try {
      const visit = async (parent: FileSystemDirectoryHandle, parentPath: string): Promise<void> => {
        for await (const entry of (parent as any).values()) {
          if (entry.kind !== "directory" || entry.name.startsWith(".")) continue;
          const path = parentPath ? `${parentPath}/${entry.name}` : entry.name;
          directories.push({ handle: entry, path });
          await visit(entry, path);
        }
      };
      await visit(vaultHandle, "");
    } catch (err: any) {
      console.error("Failed to list vault folders:", err?.message || err);
      toast.error(appT("files")("items.loadFoldersFailed"));
      return null;
    }
    return directories.sort((a, b) => a.path.localeCompare(b.path));
  }, [vaultHandle]);

  const selectTargetDirectory = useCallback(async (
    message: string,
    title: string,
    includeNewFolder = false,
  ): Promise<FileSystemDirectoryHandle | typeof NEW_FOLDER_VALUE | null> => {
    if (!vaultHandle) return null;
    const directories = await listVaultDirectories();
    if (!directories) return null;
    const options = [
      { label: appT("files")("duplicate.root", { name: vaultName ?? vaultHandle.name }), value: ROOT_VALUE },
      ...directories.map(({ path }) => ({ label: path, value: `path:${path}` })),
      ...(includeNewFolder ? [{ label: appT("files")("duplicate.newFolderOption"), value: NEW_FOLDER_VALUE }] : []),
    ];
    const chosen = await dialog.select(message, options, title);
    if (!chosen) return null;
    if (chosen === ROOT_VALUE) return vaultHandle;
    if (chosen === NEW_FOLDER_VALUE) return NEW_FOLDER_VALUE;
    return directories.find(({ path }) => `path:${path}` === chosen)?.handle ?? null;
  }, [dialog, listVaultDirectories, vaultHandle, vaultName]);

  // With `name` (typed in the file tree's inline field) there is no prompt
  // and no toast; a taken name gets " 2", " 3"… as in Finder.
  const promptAndCreateFolder = useCallback(async (targetDirectory: FileSystemDirectoryHandle, name?: string) => {
    if (!vaultHandle) return null;
    const folderName = String(name ?? await dialog.prompt(appT("files")("items.folderNamePrompt"), "", appT("files")("items.newFolder")) ?? "").trim();
    if (!folderName) return null;
    if (/[\\/]/.test(folderName)) {
      toast.error(appT("files")("items.folderSlashes"));
      return null;
    }

    try {
      const freeName = name === undefined ? folderName : await uniqueFolderName(targetDirectory, folderName);
      const folder = await withRetry(() => targetDirectory.getDirectoryHandle(freeName, { create: true }));
      // The root listing alone misses a new folder inside a subfolder, so
      // add it to the walked folders until the next index replaces them.
      let folderPath: string | undefined;
      try {
        folderPath = ((await (vaultHandle as any).resolve(folder)) as string[] | null)?.join("/");
      } catch {
        // Picked up by the next index instead.
      }
      if (folderPath) {
        setVaultFolderPaths((prev) => (prev.includes(folderPath) ? prev : [...prev, folderPath]));
      }
      await scanVault(vaultHandle);
      // An index already walking the vault may have passed this folder's
      // parent, and its folder list would drop the new one when it ends:
      // re-index (as for a new note), which takes over from that run.
      void indexVaultTags();
      return folder;
    } catch (error) {
      console.error("Failed to create folder:", error);
      toast.error(appT("files")("items.createFolderFailed"));
      return null;
    }
  }, [dialog, scanVault, indexVaultTags, setVaultFolderPaths, vaultHandle]);

  const chooseTargetDirectory = useCallback(async () => {
    const target = await selectTargetDirectory(
      appT("files")("items.chooseFileFolder"),
      appT("files")("items.newFile"),
      true,
    );
    if (target !== NEW_FOLDER_VALUE) return target;

    const parent = await selectTargetDirectory(
      appT("files")("items.chooseFolderDestination"),
      appT("files")("items.newFolder"),
    );
    if (!parent || parent === NEW_FOLDER_VALUE) return null;
    return promptAndCreateFolder(parent);
  }, [promptAndCreateFolder, selectTargetDirectory]);

  const createFile = useCallback(
    async (name: string, content: string = "", dirOverride?: FileSystemDirectoryHandle) => {
      const targetDir = dirOverride || currentDirectoryHandle || vaultHandle;
      if (!targetDir) return null;

      const trimmedName = name.trim();
      if (!trimmedName) return null;
      if (/[\\/]/.test(trimmedName)) {
        toast.error(appT("files")("items.fileSlashes"));
        return null;
      }

      const baseName = trimmedName.endsWith(".md") ? trimmedName.slice(0, -3) : trimmedName;

      try {
        const { handle: newFileHandle, fileName } = await createUniqueFile(targetDir, baseName, { keepTextName: true });

        // Write content immediately if provided.
        // If empty, pad with a newline to prevent creating a 0-byte file,
        // which causes Google Drive to hang in an infinite sync loop.
        let contentToWrite = content;
        if (!contentToWrite) contentToWrite = "\n";
        await withRetry(() => writeFileContent(newFileHandle!, contentToWrite));

        await scanVault(vaultHandle || currentDirectoryHandle || targetDir);
        await indexVaultTags();

        // Calculate path for opening
        let path = fileName;
        const resolveDir = dirOverride || currentDirectoryHandle;
        if (vaultHandle && resolveDir) {
          let isRoot = false;
          try {
            isRoot = await (vaultHandle as any).isSameEntry(resolveDir);
          } catch {
            isRoot = vaultHandle.name === resolveDir.name;
          }

          if (!isRoot) {
            try {
              const relativePath = await (vaultHandle as any).resolve(resolveDir);
              if (relativePath) {
                path = [...relativePath, fileName].join("/");
              }
            } catch (e) {
              console.warn("Failed to resolve relative path:", e);
            }
          }
        }

        await openFile(newFileHandle, path, true);

        return newFileHandle;
      } catch (err: any) {
        console.warn("File System Error:", err?.message || err);
        const isInvalidState = err.name === "InvalidStateError" || (err.message && err.message.includes("state cached"));
        if (isInvalidState) {
          toast.error(appT("files")("create.driveSyncing"));
        } else {
          toast.error(appT("files")("create.failed"));
        }
        return null;
      }
    },
    [vaultHandle, currentDirectoryHandle, scanVault, indexVaultTags, openFile],
  );

  // A target directory (e.g. from a folder's menu in the file tree) skips the
  // folder picker. The kind check guards against callers that forward an
  // event object as the first argument.
  // `fileName` (from the file tree's inline field) skips the name prompt.
  const createNewFile = useCallback(async (targetDirectory?: FileSystemDirectoryHandle, fileName?: string) => {
    if (!vaultHandle) return;

    const targetDir = targetDirectory?.kind === "directory"
      ? targetDirectory
      : await chooseTargetDirectory();
    if (!targetDir) return;

    const name = typeof fileName === "string"
      ? fileName
      : await dialog.prompt(appT("files")("items.fileNamePrompt"), appT("files")("items.untitled"), appT("files")("items.newFile"));
    if (!name?.trim()) return;

    return createFile(name.trim(), "", targetDir);
  }, [vaultHandle, chooseTargetDirectory, createFile, dialog]);

  const createFolder = useCallback(async (parentDirectory?: FileSystemDirectoryHandle, folderName?: string) => {
    if (parentDirectory?.kind === "directory") return promptAndCreateFolder(parentDirectory, folderName);
    const targetDirectory = await selectTargetDirectory(
      appT("files")("items.chooseFolderDestination"),
      appT("files")("items.newFolder"),
    );
    if (!targetDirectory || targetDirectory === NEW_FOLDER_VALUE) return null;
    return promptAndCreateFolder(targetDirectory);
  }, [promptAndCreateFolder, selectTargetDirectory]);

  return {
    chooseTargetDirectory,
    createFile,
    createNewFile,
    createFolder,
  };
}
