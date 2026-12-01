import type { Command } from "@/app/components/CommandPalette/CommandPaletteContext";
import type { EditorCommandContext } from "./use-editor-command-context";

// Browser vaults and whole-vault export/import (backups, moving a vault
// between browsers or onto disk).
export function buildVaultStorageCommands(context: EditorCommandContext): Command[] {
  const {
    dialog,
    deleteBrowserVault,
    exportVaultToFolder,
    exportVaultZip,
    importIntoVault,
    isBrowserVaultSupported,
    renameBrowserVault,
    isVaultSupported,
    setBrowserVaultDialogOpen,
    supportsFolderImport,
    vaultDescriptor,
    vaultHandle,
    t,
  } = context;

  return [
    ...(isBrowserVaultSupported
      ? [{
          id: "browser-vaults",
          label: t("commands.browserVaults"),
          description: t("commands.browserVaultsDescription"),
          category: "Vault" as const,
          keywords: "vault offline storage opfs safari firefox mobile new open",
          action: () => setBrowserVaultDialogOpen(true),
        }]
      : []),
    ...(vaultHandle
      ? [
          {
            id: "export-vault-zip",
            label: t("commands.exportZip"),
            description: t("commands.exportZipDescription"),
            category: "Vault" as const,
            keywords: "backup download archive zip export vault",
            action: () => { void exportVaultZip(); },
          },
          ...(isVaultSupported
            ? [{
                id: "export-vault-folder",
                label: t("commands.exportFolder"),
                description: t("commands.exportFolderDescription"),
                category: "Vault" as const,
                keywords: "backup copy folder disk export vault",
                action: () => { void exportVaultToFolder(); },
              }]
            : []),
          {
            id: "import-into-vault",
            label: t("commands.importFiles"),
            description: t("commands.importFilesDescription"),
            category: "Vault" as const,
            keywords: "restore upload zip import files vault",
            action: () => { void importIntoVault("files"); },
          },
          ...(supportsFolderImport
            ? [{
                id: "import-folder-into-vault",
                label: t("commands.importFolder"),
                description: t("commands.importFolderDescription"),
                category: "Vault" as const,
                keywords: "restore upload folder import vault",
                action: () => { void importIntoVault("folder"); },
              }]
            : []),
        ]
      : []),
    ...(vaultDescriptor?.kind === "browser"
      ? [{
          id: "rename-browser-vault",
          label: t("commands.renameVault"),
          description: t("commands.renameVaultDescription"),
          category: "Vault" as const,
          keywords: "rename name title browser vault",
          action: async () => {
            const next = await dialog.prompt(t("commands.vaultName"), vaultDescriptor.displayName, t("commands.renameVaultTitle"));
            if (typeof next === "string") await renameBrowserVault(vaultDescriptor, next);
          },
        }, {
          id: "delete-browser-vault",
          label: t("commands.deleteBrowserVault"),
          description: t("commands.deleteBrowserVaultDescription"),
          category: "Vault" as const,
          keywords: "remove delete browser vault storage",
          danger: true,
          action: async () => {
            const confirmed = await dialog.confirm(
              t("commands.deleteBrowserVaultBody", { name: vaultDescriptor.displayName }),
              t("commands.deleteBrowserVaultTitle"),
              t("commands.deleteVault"),
              t("commands.cancel"),
            );
            if (confirmed) await deleteBrowserVault(vaultDescriptor);
          },
        }]
      : []),
  ];
}
