"use client";

import { useAtomValue } from "jotai";
import { useTranslations } from "next-intl";
import { atom_vaultHandle } from "@/app/atoms/vault-atoms";
import type { Command } from "@/app/components/CommandPalette/CommandPaletteContext";
import useIsMobileChrome from "@/app/hooks/use-mobile-chrome";
import { usePins } from "@/app/hooks/use-pins";
import { PIN_PAGES } from "@/app/services/pins-model";
import { englishShell, withEnglishLabel } from "@/app/i18n/english";
import RegisteredCommands from "./RegisteredCommands";

// Pin Page to Sidebar…: a palette menu with one command per app page (All
// Notes, Tags, Tasks, Templates, Trash, Settings) that pins it to the
// sidebar's Pinned section; an already pinned page is disabled. Mounted by
// EditorShell, so it's offered on every /editor route. Disabled without a
// vault, and on mobile, which has no sidebar.
export default function PinCommands() {
  const t = useTranslations("shell");
  const hasVault = !!useAtomValue(atom_vaultHandle);
  const isMobileChrome = useIsMobileChrome();
  const { isPinned, pin } = usePins();

  const command: Command = {
    id: "pin-page",
    label: t("commands.pinPage"),
    category: "Workspace",
    keywords: withEnglishLabel("pin page sidebar tasks tags templates trash settings all notes favorite", t("commands.pinPage"), englishShell("commands.pinPage")),
    disabledReason: !hasVault ? t("commands.openVaultFirst") : isMobileChrome ? t("commands.noSidebarHere") : undefined,
    subcommands: PIN_PAGES.map((page): Command => ({
      id: `pin-page:${page}`,
      label: t(`pages.${page}`),
      category: "Workspace",
      keywords: englishShell(`pages.${page}`),
      disabledReason: isPinned("page", page) ? t("commands.alreadyPinned") : undefined,
      action: () => pin("page", page),
    })),
    action: () => {},
  };

  return <RegisteredCommands commands={[command]} />;
}
