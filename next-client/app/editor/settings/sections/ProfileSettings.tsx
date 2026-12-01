"use client";

import React from "react";
import { useAtom, useSetAtom } from "jotai";
import { useTranslations } from "next-intl";
import {
  atom_commandUseCounts,
  atom_palettePinnedItems,
  atom_recentCommandIds,
  atom_recentFilePaths,
  atom_userName,
} from "@/app/atoms/ui-atoms";
import Button from "@/app/components/Button";
import { BareInput, FIELD_COMPACT_CLASS } from "@/app/components/Input";
import { showSuccessToast } from "@/app/components/Toastr";
import { useDialog } from "@/app/hooks/use-dialog";
import { SettingGroup, SettingItem, SettingNote } from "../components/SettingControls";

// Settings → General, first groups: the name first asked for in the Welcome
// wizard (trimmed on blur like the wizard does), a note on where data lives,
// and clearing the command palette's history.
export default function ProfileSettings() {
  const t = useTranslations("settings.general");
  const [userName, setUserName] = useAtom(atom_userName);
  const setRecentCommandIds = useSetAtom(atom_recentCommandIds);
  const setRecentFilePaths = useSetAtom(atom_recentFilePaths);
  const setCommandUseCounts = useSetAtom(atom_commandUseCounts);
  const setPalettePinnedItems = useSetAtom(atom_palettePinnedItems);
  const dialog = useDialog();

  const clearCommandHistory = async () => {
    const confirmed = await dialog.confirm(t("clearConfirm"), t("clearConfirmTitle"), t("clear"));
    if (!confirmed) return;
    setRecentCommandIds([]);
    setRecentFilePaths([]);
    setCommandUseCounts({});
    setPalettePinnedItems([]);
    showSuccessToast(t("cleared"));
  };

  return (
    <>
      <SettingGroup title={t("profileGroup")}>
        <SettingItem
          label={t("yourName")}
          description={t("yourNameDescription")}
          control={
            <BareInput
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              onBlur={() => setUserName(userName.trim())}
              placeholder={t("yourNamePlaceholder")}
              aria-label={t("yourNamePlaceholder")}
              maxLength={60}
              className={`${FIELD_COMPACT_CLASS} w-44`}
            />
          }
        />
      </SettingGroup>
      <SettingGroup title={t("dataGroup")}>
        <SettingNote>{t("dataNote")}</SettingNote>
        <SettingItem
          label={t("commandHistory")}
          description={t("commandHistoryDescription")}
          control={
            <Button variant="warning" onClick={clearCommandHistory} className="h-8 px-4 text-ui-footnote font-medium">
              {t("clear")}
            </Button>
          }
        />
      </SettingGroup>
    </>
  );
}
