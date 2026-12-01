"use client";

import React from "react";
import { useAtom, useAtomValue } from "jotai";
import { useTranslations } from "next-intl";
import { atom_draftHasText } from "@/app/atoms/atoms";
import { atom_folderPromptDismissed } from "@/app/atoms/ui-atoms";
import Button from "@/app/components/Button";
import { useFileSystem } from "@/app/hooks/use-file-system";

interface FolderPromptProps {
  onChooseFolder: () => void;
  onDownload: () => void;
  // "top" on phones: just under the file bar, clear of the keyboard and the
  // formatting toolbar docked above it.
  placement?: "bottom" | "top";
}

// `folder-prompt`: steps aside while the editor's `/` menu is open, which it
// would otherwise cover (globals.scss).
const barBase = "folder-prompt fixed inset-x-0 z-30 flex justify-center px-4 pointer-events-none";
const barPlacement = {
  bottom: "bottom-[calc(env(safe-area-inset-bottom)+1rem)]",
  top: "top-[3.25rem]",
};

// Asks where notes live once there is something to keep: shown while no
// vault is open and the draft has text, at the bottom of the window (the
// top on phones). One sentence, one primary action
// (Choose Folder…, or Keep Files in This Browser where folders can't be
// opened, or Download where neither works) and Not Now, which shrinks it to
// a quiet "Not saved to a folder" mark that opens it again. The editor page decides when it
// can show (no vault, not locked).
export default function FolderPrompt({ onChooseFolder, onDownload, placement = "bottom" }: FolderPromptProps) {
  const t = useTranslations("shell.folderPrompt");
  const bar = `${barBase} ${barPlacement[placement]}`;
  const hasText = useAtomValue(atom_draftHasText);
  const [dismissed, setDismissed] = useAtom(atom_folderPromptDismissed);
  const { isVaultSupported, isBrowserVaultSupported } = useFileSystem();
  if (!hasText) return null;

  if (dismissed) {
    return (
      <div className={bar}>
        <Button
          variant="unstyled"
          onClick={() => setDismissed(false)}
          className="glass-panel pointer-events-auto h-7 rounded-full px-3 text-ui-caption text-fg-muted hover:text-fg transition-colors"
        >
          {t("notSaved")}
        </Button>
      </div>
    );
  }

  const canChoose = isVaultSupported || isBrowserVaultSupported;
  const detail = isVaultSupported
    ? t("detailVault")
    : isBrowserVaultSupported
      ? t("detailBrowser")
      : t("detailNone");
  const primaryLabel = isVaultSupported ? t("chooseFolder") : isBrowserVaultSupported ? t("keepInBrowser") : t("download");

  return (
    <div className={bar}>
      <section
        aria-label={t("label")}
        className="glass-panel pointer-events-auto flex max-w-xl flex-wrap items-center gap-x-4 gap-y-2 rounded-xl py-2 pl-4 pr-2"
      >
        <p className="min-w-0 flex-1 basis-56 text-ui-footnote text-fg">
          <span className="font-semibold">{t("heading")}</span>{" "}
          <span className="text-fg-muted">{detail}</span>
        </p>
        <div className="ml-auto flex items-center gap-1">
          <Button variant="tertiary" onClick={() => setDismissed(true)} className="!h-9">
            {t("notNow")}
          </Button>
          <Button variant="primary" onClick={canChoose ? onChooseFolder : onDownload} className="!h-9 !px-4">
            {primaryLabel}
          </Button>
        </div>
      </section>
    </div>
  );
}
