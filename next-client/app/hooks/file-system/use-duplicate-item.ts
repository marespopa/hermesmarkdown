"use client";

import { useAtom } from "jotai";
import { useCallback } from "react";
import toast from "react-hot-toast";
import { atom_vaultHandle } from "@/app/atoms/atoms";
import { useDialog } from "../use-dialog";
import { withRetry } from "./shared";
import { writeFileContent } from "@/app/services/file-writer";
import { appT } from "@/app/i18n/app-translator";

interface UseDuplicateItemProps {
  scanVault: (handle: FileSystemDirectoryHandle) => Promise<void>;
  indexVaultTags: (passedHandle?: FileSystemDirectoryHandle) => Promise<void>;
  openFile: (fileHandle: FileSystemFileHandle, providedPath?: string, force?: boolean) => Promise<void>;
}

export function useDuplicateItem({ scanVault, indexVaultTags, openFile }: UseDuplicateItemProps) {
  const [vaultHandle] = useAtom(atom_vaultHandle);
  const dialog = useDialog();

  const duplicateFile = useCallback(
    async (handle: FileSystemHandle) => {
      if (!vaultHandle || handle.kind !== "file") return;

      const currentBaseName = handle.name.endsWith(".md") ? handle.name.slice(0, -3) : handle.name;

      // Same folder-picker used by "New File", so the duplicate can be placed
      // in a different folder instead of always landing next to the original.
      const subDirs: FileSystemDirectoryHandle[] = [];
      try {
        for await (const entry of (vaultHandle as any).values()) {
          if (entry.kind === "directory" && !entry.name.startsWith(".")) {
            subDirs.push(entry);
          }
        }
      } catch (err: any) {
        console.warn("Failed to list vault subdirectories:", err?.message || err);
      }
      subDirs.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));

      const options = [
        { label: appT("files")("duplicate.root", { name: vaultHandle.name }), value: "__root__" },
        ...subDirs.map((d) => ({ label: d.name, value: d.name })),
        { label: appT("files")("duplicate.newFolderOption"), value: "__new_folder__" },
      ];
      const chosen = await dialog.select(appT("files")("duplicate.chooseFolder"), options, appT("files")("duplicate.title"));
      if (!chosen) return;

      let parentDir: FileSystemDirectoryHandle = vaultHandle;
      if (chosen === "__new_folder__") {
        const folderName = await dialog.prompt(appT("files")("items.folderNamePrompt"), "", appT("files")("items.newFolder"));
        if (!folderName) return;
        try {
          parentDir = await withRetry(() => vaultHandle.getDirectoryHandle(folderName, { create: true }));
          await scanVault(vaultHandle);
        } catch (err: any) {
          console.error("File System Error:", err?.message || err);
          toast.error(appT("files")("items.createFolderFailed"));
          return;
        }
      } else if (chosen !== "__root__") {
        const found = subDirs.find((d) => d.name === chosen);
        if (found) parentDir = found;
      }

      const enteredName = await dialog.prompt(
        appT("files")("duplicate.namePrompt"),
        appT("files")("duplicate.copyName", { name: currentBaseName }),
        appT("files")("duplicate.title"),
      );
      if (!enteredName) return;

      try {
        const fileHandle = handle as FileSystemFileHandle;
        const file = await fileHandle.getFile();
        const content = await file.text();

        const baseName = enteredName.endsWith(".md") ? enteredName.slice(0, -3) : enteredName;
        let newName = `${baseName}.md`;
        let counter = 2;
        let newFileHandle: FileSystemFileHandle | null = null;

        while (true) {
          try {
            await withRetry(() => parentDir.getFileHandle(newName, { create: false }));
            newName = `${baseName} (${counter++}).md`;
          } catch (err: any) {
            if (err.name === "NotFoundError") {
              newFileHandle = await withRetry(() => parentDir.getFileHandle(newName, { create: true }));
              break;
            }
            throw err;
          }
        }

        if (!newFileHandle) throw new Error("Failed to resolve file handle");

        await withRetry(() => writeFileContent(newFileHandle!, content));

        await scanVault(parentDir);
        indexVaultTags();

        let path = newName;
        try {
          const relativePath = await (vaultHandle as any).resolve(newFileHandle);
          if (relativePath) path = relativePath.join("/");
        } catch {
          // fall back to bare filename
        }

        await openFile(newFileHandle, path, true);
      } catch (err: any) {
        console.error("File System Error:", err?.message || err);
        toast.error(err.message || appT("files")("duplicate.failed"));
      }
    },
    [vaultHandle, scanVault, indexVaultTags, openFile, dialog],
  );

  return { duplicateFile };
}
