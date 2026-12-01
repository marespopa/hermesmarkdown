"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useAtom } from "jotai";
import { useTranslations } from "next-intl";
import { IoClose } from "react-icons/io5";
import OverlayPanel from "@/app/components/OverlayLayer/OverlayPanel";
import { atom_keyboardShortcutsOpen } from "@/app/atoms/ui-atoms";
import { formatShortcut, isMacPlatform, localizeKeys } from "@/app/utils/platform";
import { formatPageShortcut, PAGE_SHORTCUTS } from "@/app/components/CommandPalette/page-shortcuts";
import useIsMobileChrome from "@/app/hooks/use-mobile-chrome";
import Button from "@/app/components/Button";
import type { Translator } from "@/app/i18n/translator";
import type { Messages } from "@/messages";

type ShortcutGroup = {
  id: "general" | "formatting" | "tables";
  shortcuts: { label: string; keys: string }[];
};

// Listed statically rather than read from registered commands: editor
// commands only register on /editor, and the overlay also opens from Settings.
// Labels and the words in key captions ("or", "Click") come from
// `shell.shortcuts`; key names follow the language too (localizeKeys).
function getShortcutGroups(t: Translator<"shell">): ShortcutGroup[] {
  const mac = isMacPlatform();
  // Captions are written with English key names; localizeKeys gives the language's ("Strg", "Umschalt").
  const mod = mac ? "⌘" : "Ctrl+";
  const shift = mac ? "⇧" : "Shift+";
  const or = (a: string, b: string) => t("shortcuts.keys.or", { a, b });
  const item = (id: Parameters<typeof itemLabel>[1], keys: string) => ({ label: itemLabel(t, id), keys: localizeKeys(keys) });
  return [
    {
      id: "general",
      shortcuts: [
        item("quickSwitcher", `Shift Shift / ${formatShortcut("P")}`),
        item("commandPalette", formatShortcut("P", { shift: true })),
        item("searchText", formatShortcut("F", { shift: true })),
        item("openPinned", `${formatShortcut("1")}–9`),
        item("previousFile", formatShortcut("0")),
        item("newFile", mac ? "⌃⌥N" : "Ctrl+Alt+N"),
        item("closeTab", formatShortcut("W", { alt: true })),
        item("save", formatShortcut("S")),
        item("showFiles", formatShortcut("E", { shift: true })),
        item("showFilesOutside", formatShortcut("B")),
        ...PAGE_SHORTCUTS.map((shortcut) => ({
          label: t("shortcuts.items.openPage", { page: t(`pages.${shortcut.page}`) }),
          keys: formatPageShortcut(shortcut),
        })),
        item("sidebar", t("shortcuts.keys.list", { a: formatShortcut("\\"), b: formatShortcut("S", { alt: true }), c: mac ? "⌃[" : "Ctrl+[" })),
        item("shortcuts", formatShortcut("?")),
        item("docs", "F1"),
        item("focus", formatShortcut("Z", { alt: true })),
        item("outline", formatShortcut("M", { shift: true })),
        item("askAi", formatShortcut("J")),
        item("pinCommand", formatShortcut("D")),
        item("closeDialog", "Esc"),
      ],
    },
    {
      id: "formatting",
      shortcuts: [
        item("bold", formatShortcut("B")),
        item("italic", formatShortcut("I")),
        item("strikethrough", `${formatShortcut("S", { shift: true })} / ${formatShortcut("X", { shift: true })}`),
        item("inlineCode", `${formatShortcut("M", { shift: true })} / ${formatShortcut("E")}`),
        item("plainText", formatShortcut("0", { alt: true })),
        item("heading", `${formatShortcut("", { alt: true })}1–6`),
        item("numberedList", formatShortcut("7", { shift: true })),
        item("bulletedList", formatShortcut("8", { shift: true })),
        item("quote", formatShortcut("9", { shift: true })),
        item("link", formatShortcut("K", { alt: true })),
        item("codeBlock", formatShortcut("C", { alt: true })),
        item("table", formatShortcut("I", { shift: true })),
        item("emoji", t("shortcuts.keys.emoji")),
        item("find", formatShortcut("F")),
        item("nextMatch", formatShortcut("D")),
        item("allMatches", formatShortcut("L", { shift: true })),
        item("addCursor", `${mod}${t("shortcuts.keys.click")}`),
        item("columnSelection", `${mac ? "⌥" : "Alt+"}${t("shortcuts.keys.drag")}`),
        item("cycleTask", `${mod}Enter`),
        item("indent", "Tab / Shift+Tab"),
        item("helper", `${mod}${shift}Enter`),
        item("undo", formatShortcut("Z")),
        item("redo", mac ? "⌘⇧Z / ⌘Y" : "Ctrl+Y"),
      ],
    },
    {
      id: "tables",
      shortcuts: [
        item("nextCell", "Tab / Shift+Tab"),
        item("cellBelow", "Enter"),
        item("moveAcross", t("shortcuts.keys.arrows")),
        item("leaveTable", "Esc"),
        item("insertRowBelow", `${mod}Enter`),
        item("deleteRow", `${mod}${shift}Backspace`),
        item("moveRow", mac ? "⌥↑ / ⌥↓" : "Alt+↑ / Alt+↓"),
        item("insertRow", mac ? or("⌘⌥↑ / ↓", "⌘⌥[ / ]") : or("Ctrl+Alt+↑ / ↓", "Ctrl+Alt+[ / ]")),
        item("insertColumn", mac ? or("⌘⌥← / →", "⌘⌥- / =") : or("Ctrl+Alt+← / →", "Ctrl+Alt+- / =")),
        item("moveColumn", mac ? "⌘⌥⇧← / →" : "Ctrl+Alt+Shift+← / →"),
        item("tableActions", t("shortcuts.keys.rightClick")),
      ],
    },
  ];
}

type ItemId = Exclude<keyof Messages["shell"]["shortcuts"]["items"], "openPage">;
function itemLabel(t: Translator<"shell">, id: ItemId): string {
  return t(`shortcuts.items.${id}`);
}

export default function KeyboardShortcutsOverlay() {
  const [isOpen, setIsOpen] = useAtom(atom_keyboardShortcutsOpen);
  const isMobileChrome = useIsMobileChrome();
  const t = useTranslations("shell");
  const groups = useMemo(() => getShortcutGroups(t), [t]);
  const [activeTab, setActiveTab] = useState<ShortcutGroup["id"]>(groups[0].id);

  useEffect(() => {
    if (isOpen) setActiveTab(groups[0].id);
    // Only reset when the overlay opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const close = () => setIsOpen(false);
  const currentGroup = groups.find((g) => g.id === activeTab) ?? groups[0];

  return (
    <OverlayPanel
      isOpen={isOpen}
      onClose={close}
      variant={isMobileChrome ? "sheet" : "modal"}
      backdrop="dim"
      backdropClassName={`transition-opacity duration-overlay-backdrop ${isOpen ? "opacity-100" : "opacity-0"}`}
      exitDurationMs={100}
      containerClassName={isMobileChrome ? "" : "items-center justify-center p-4"}
      panelClassName={
        isMobileChrome
          ? "flex-1 flex flex-col bg-chrome animate-in slide-in-from-bottom duration-overlay-panel"
          : "w-[560px] max-w-[calc(100vw-2rem)] max-h-[calc(100dvh-2rem)] flex flex-col glass-panel rounded-xl overflow-hidden"
      }
      ariaLabelledBy="keyboard-shortcuts-title"
    >
      <div className="p-4 border-b border-b-edge flex items-center justify-between">
        <h2 id="keyboard-shortcuts-title" className="text-ui-title-3 text-fg">
          {t("shortcuts.title")}
        </h2>
        <Button variant="close"
          onClick={close}
          aria-label={t("shortcuts.close")}
        >
          <IoClose size={20} aria-hidden="true" />
        </Button>
      </div>
      <div role="tablist" aria-label={t("shortcuts.categories")} className="shrink-0 flex items-center gap-1 px-2 pt-2 border-b border-b-edge overflow-x-auto overflow-y-hidden">
        {groups.map((group) => (
          <Button variant="unstyled"
            key={group.id}
            role="tab"
            aria-selected={activeTab === group.id}
            onClick={() => setActiveTab(group.id)}
            className={`shrink-0 px-3 py-2 text-ui-footnote border-b-2 -mb-px transition-colors ${
              activeTab === group.id
                ? "border-accent text-fg"
                : "border-transparent text-fg-muted hover:text-fg"
            }`}
          >
            {t(`shortcuts.groups.${group.id}`)}
          </Button>
        ))}
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto p-4">
        <div role="tabpanel" className="flex flex-col gap-1.5">
          {currentGroup.shortcuts.map((shortcut) => (
            <div key={shortcut.label} className="flex items-center justify-between gap-3 text-[14px] text-fg">
              <span className="truncate">{shortcut.label}</span>
              <span className="shrink-0 font-mono text-ui-micro text-fg-muted px-1.5 py-0.5 rounded border border-edge bg-paper-light dark:bg-paper-dark">
                {shortcut.keys}
              </span>
            </div>
          ))}
        </div>
      </div>
    </OverlayPanel>
  );
}
