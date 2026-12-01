"use client";

import { useAtom } from "jotai";
import { useTranslations } from "next-intl";
import { atom_companionOpen } from "@/app/atoms/companion-atoms";
import { atom_pageOnly, atom_sidebarOpen } from "@/app/atoms/ui-atoms";
import { useRegisterCommand } from "@/app/components/CommandPalette/CommandPaletteContext";
import { englishShell, withEnglishLabel } from "@/app/i18n/english";
import { formatShortcut } from "@/app/utils/platform";

// The shell's own palette commands: show / hide the sidebar and the AI
// companion, and Focus. EditorShell mounts it on every route that has them, so they work
// with no note open too; `hasCompanion` is false until AI is set up.
export default function ShellCommands({ hasCompanion }: { hasCompanion: boolean }) {
  const t = useTranslations("shell.commands");
  // The label shown, and keywords that add its English one.
  const named = (key: "showSidebar" | "hideSidebar" | "enterFocus" | "exitFocus" | "showCompanion" | "hideCompanion", keywords: string) => ({
    label: t(key),
    keywords: withEnglishLabel(keywords, t(key), englishShell(`commands.${key}`)),
  });
  const [sidebarOpen, setSidebarOpen] = useAtom(atom_sidebarOpen);
  const [companionOpen, setCompanionOpen] = useAtom(atom_companionOpen);
  const [pageOnly, setPageOnly] = useAtom(atom_pageOnly);

  useRegisterCommand({
    id: "toggle-sidebar",
    ...named(sidebarOpen ? "hideSidebar" : "showSidebar", "sidebar open notes files tree navigation panel show hide toggle"),
    shortcut: formatShortcut("\\"),
    action: () => setSidebarOpen(!sidebarOpen),
  });
  useRegisterCommand({
    id: "toggle-focus",
    ...named(pageOnly ? "exitFocus" : "enterFocus", "toggle zen quiet clean hide sidebar companion outline word count writing full screen minimal just the page no distraction free mode dim paragraph sentence typewriter"),
    shortcut: formatShortcut("Z", { alt: true }),
    action: () => setPageOnly(!pageOnly),
  });
  useRegisterCommand(hasCompanion ? {
    id: "toggle-companion",
    ...named(companionOpen ? "hideCompanion" : "showCompanion", "ai companion assistant chat panel show hide toggle"),
    category: "AI",
    action: () => setCompanionOpen(!companionOpen),
  } : null);
  return null;
}
