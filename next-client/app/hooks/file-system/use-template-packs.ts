"use client";

import { useCallback } from "react";
import { useStore } from "jotai";
import toast from "react-hot-toast";
import { atom_templatesFolder } from "@/app/atoms/template-atoms";
import { atom_vaultHandle, resolveFileHandleAtPath } from "@/app/atoms/vault-atoms";
import { writeFileContent } from "@/app/services/file-writer";
import { folderTemplateDisplayName } from "@/app/utils/templates/folder-template";
import { sanitizePackName } from "@/app/utils/templates/template-registry";
import type { FolderTemplate, TemplateEntry, TemplatePack } from "@/app/utils/templates/template-registry";
import { useDialog } from "../use-dialog";
import { useFileSystem } from "../use-file-system";
import { withRetry } from "./shared";
import { ensureVaultFolder } from "./unique-file";
import { appT } from "@/app/i18n/app-translator";

export { sanitizePackName };

async function folderHandle(vaultHandle: FileSystemDirectoryHandle, path: string): Promise<FileSystemDirectoryHandle> {
  let current = vaultHandle;
  for (const part of path.split("/").filter(Boolean)) current = await current.getDirectoryHandle(part);
  return current;
}

async function folderExists(vaultHandle: FileSystemDirectoryHandle, path: string): Promise<boolean> {
  try {
    await folderHandle(vaultHandle, path);
    return true;
  } catch {
    return false;
  }
}

// The Templates page's pack actions. A pack is a subfolder of the templates
// folder (template-registry.ts), so every action is a plain file operation:
// duplicating copies the files into a new folder (new packs are made by the
// template wizard, with their first template), and deleting moves the folder, one template, or a folder template,
// to the vault's Trash (Undo).
export function useTemplatePacks() {
  const store = useStore();
  const dialog = useDialog();
  const { scanVault, indexVaultTags, trashItems } = useFileSystem();

  const refresh = useCallback(async (vaultHandle: FileSystemDirectoryHandle) => {
    await scanVault(vaultHandle);
    await indexVaultTags();
  }, [scanVault, indexVaultTags]);

  // Asks for a pack name not taken yet; null when cancelled.
  const askPackName = useCallback(async (title: string, suggested: string): Promise<string | null> => {
    const vaultHandle = store.get(atom_vaultHandle);
    if (!vaultHandle) return null;
    const answer = await dialog.prompt(appT("files")("templates.packNamePrompt"), suggested, title);
    if (answer === null || answer === undefined) return null;
    const name = sanitizePackName(String(answer));
    if (!name) return null;
    if (await folderExists(vaultHandle, `${store.get(atom_templatesFolder).folder}/${name}`)) {
      toast.error(appT("files")("templates.packExists", { name }));
      return null;
    }
    return name;
  }, [store, dialog]);

  // Copies the pack's templates (as saved on disk) into a new pack folder.
  const duplicatePack = useCallback(async (pack: TemplatePack): Promise<string | null> => {
    const vaultHandle = store.get(atom_vaultHandle);
    const name = await askPackName(appT("files")("templates.duplicatePack"), appT("files")("templates.packCopy", { name: pack.name || appT("files")("templates.defaultPack") }));
    if (!vaultHandle || !name) return null;
    try {
      const dir = await ensureVaultFolder(vaultHandle, `${store.get(atom_templatesFolder).folder}/${name}`);
      for (const template of pack.templates) {
        const text = await (await (await resolveFileHandleAtPath(vaultHandle, template.path)).getFile()).text();
        const handle = await withRetry(() => dir.getFileHandle(template.path.split("/").pop()!, { create: true }));
        await withRetry(() => writeFileContent(handle, text || "\n"));
      }
      await refresh(vaultHandle);
      toast.success(appT("files")("templates.duplicated", { name }));
      return name;
    } catch (err) {
      console.warn("Couldn't duplicate template pack:", err);
      toast.error(appT("files")("templates.duplicateFailed"));
      return null;
    }
  }, [store, askPackName, refresh]);

  // Moves the pack's folder to the vault's Trash, after asking.
  const deletePack = useCallback(async (pack: TemplatePack): Promise<boolean> => {
    const vaultHandle = store.get(atom_vaultHandle);
    if (!vaultHandle || !pack.name) return false;
    const count = pack.templates.length;
    const ok = await dialog.confirm(
      count
        ? appT("files")("templates.deletePackWithTemplatesConfirm", { name: pack.name, count })
        : appT("files")("templates.deletePackConfirm", { name: pack.name }),
      appT("files")("templates.deletePack"),
      appT("files")("templates.delete"),
      appT("files")("templates.cancel"),
    );
    if (!ok) return false;
    try {
      await trashItems([{ handle: await folderHandle(vaultHandle, pack.folder), path: pack.folder }]);
      return true;
    } catch (err) {
      console.warn("Couldn't delete template pack:", err);
      toast.error(appT("files")("templates.deletePackFailed"));
      return false;
    }
  }, [store, dialog, trashItems]);

  // Moves one template file to the vault's Trash, after asking.
  const deleteTemplate = useCallback(async (template: TemplateEntry): Promise<boolean> => {
    const vaultHandle = store.get(atom_vaultHandle);
    if (!vaultHandle) return false;
    const ok = await dialog.confirm(appT("files")("templates.deleteTemplateConfirm", { name: template.name }), appT("files")("templates.deleteTemplate"), appT("files")("templates.delete"), appT("files")("templates.cancel"));
    if (!ok) return false;
    try {
      await trashItems([{ handle: await resolveFileHandleAtPath(vaultHandle, template.path), path: template.path }]);
      return true;
    } catch (err) {
      console.warn("Couldn't delete template:", err);
      toast.error(appT("files")("templates.deleteTemplateFailed"));
      return false;
    }
  }, [store, dialog, trashItems]);

  // Moves a folder template (its whole folder) to the vault's Trash, after asking.
  const deleteFolderTemplate = useCallback(async (template: FolderTemplate): Promise<boolean> => {
    const vaultHandle = store.get(atom_vaultHandle);
    if (!vaultHandle) return false;
    const name = folderTemplateDisplayName(template.name, new Date());
    const ok = await dialog.confirm(appT("files")("templates.deleteFolderTemplateConfirm", { name }), appT("files")("templates.deleteFolderTemplate"), appT("files")("templates.delete"), appT("files")("templates.cancel"));
    if (!ok) return false;
    try {
      await trashItems([{ handle: await folderHandle(vaultHandle, template.folder), path: template.folder }]);
      return true;
    } catch (err) {
      console.warn("Couldn't delete folder template:", err);
      toast.error(appT("files")("templates.deleteFolderTemplateFailed"));
      return false;
    }
  }, [store, dialog, trashItems]);

  return { duplicatePack, deletePack, deleteTemplate, deleteFolderTemplate };
}
