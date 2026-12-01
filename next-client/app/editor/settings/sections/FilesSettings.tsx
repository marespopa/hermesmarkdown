"use client";

import React from "react";
import { useAtom } from "jotai";
import { useTranslations } from "next-intl";
import { atom_autosaveMode, atom_showHiddenFiles } from "@/app/atoms/atoms";
import { atom_searchMarkdownOnly } from "@/app/atoms/ui-atoms";
import Toggle from "@/app/components/Toggle";
import { useFileSystem } from "@/app/hooks/use-file-system";
import { formatShortcut } from "@/app/utils/platform";
import { SelectControl, SettingGroup, SettingItem } from "../components/SettingControls";
import PrivacyModeSetting from "./PrivacyModeSetting";

// Settings → Files: Vault (hidden files, code file search) and Autosave
// groups, then Privacy (PrivacyModeSetting).
export default function FilesSettings() {
  const t = useTranslations("settings.files");
  const tOptions = useTranslations("settings.options");
  const [autosaveMode, setAutosaveMode] = useAtom(atom_autosaveMode);
  const [showHiddenFiles, setShowHiddenFiles] = useAtom(atom_showHiddenFiles);
  const [searchMarkdownOnly, setSearchMarkdownOnly] = useAtom(atom_searchMarkdownOnly);
  const { scanVault, indexVaultTags, vaultHandle } = useFileSystem();

  const handleShowHiddenFilesChange = (next: boolean) => {
    setShowHiddenFiles(next);
    // Rescan immediately — this page is a separate route from the editor, so
    // the tree-owning hook isn't mounted here to react to the atom change itself.
    if (!vaultHandle) return;
    scanVault(vaultHandle as any, next);
    indexVaultTags(vaultHandle as any, next);
  };

  return (
    <>
      <SettingGroup title={t("vaultGroup")}>
        <SettingItem
          label={t("showHiddenFiles")}
          description={t("showHiddenFilesDescription")}
          control={<Toggle variant="soft" active={showHiddenFiles} onChange={handleShowHiddenFilesChange} />}
        />
        <SettingItem
          label={t("markdownOnly")}
          description={t("markdownOnlyDescription")}
          control={<Toggle variant="soft" active={searchMarkdownOnly} onChange={setSearchMarkdownOnly} />}
        />
      </SettingGroup>
      <SettingGroup title={t("autosaveGroup")}>
        <SettingItem
          label={t("autosaveMode")}
          description={t("autosaveModeDescription")}
          control={
            <SelectControl value={autosaveMode} onChange={(v) => setAutosaveMode(v as any)} ariaLabel={t("autosaveMode")}>
              <option value="afterDelay">{tOptions("autosave.afterDelay")}</option>
              <option value="manual">{t("manualOption", { shortcut: formatShortcut("S") })}</option>
            </SelectControl>
          }
        />
      </SettingGroup>
      <PrivacyModeSetting />
    </>
  );
}
