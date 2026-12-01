"use client";

import { useAtom } from "jotai";
import { useLocale, useTranslations } from "next-intl";
import {
  atom_autosaveMode,
  atom_editorFontFamily,
  atom_renderedFontSize,
  atom_vimMode,
  atom_wordWrap,
} from "@/app/atoms/atoms";
import { atom_focusMode, atom_fullWidth, atom_lineNumbers, atom_showInvisibles, atom_showOutline, atom_showWordCount, atom_typewriterLevel, atom_typewriterSound } from "@/app/atoms/ui-atoms";
import { useRegisterCommand, type Command } from "@/app/components/CommandPalette/CommandPaletteContext";
import { useChooseLocale } from "@/app/components/LanguageSwitcher/use-choose-locale";
import { LOCALES, LOCALE_NAMES, type Locale } from "@/app/i18n/config";
import { englishSettings, withEnglishLabel } from "@/app/i18n/english";
import { FOCUS_OPTIONS } from "../focus-options";
import { TYPEWRITER_OPTIONS } from "../typewriter-options";
import { FONTS, TEXT_SIZES } from "../font-options";
import { formatShortcut } from "@/app/utils/platform";

function RegisteredCommand({ command }: { command: Command }) {
  useRegisterCommand(command);
  return null;
}

type Toggle = "fullWidth" | "wordWrap" | "lineNumbers" | "invisibles" | "wordCount" | "typewriterSound" | "outline" | "vimMode";

// The settings as palette commands, in the app's language. Each also matches
// its English name (withEnglishLabel), so a German reader can search either.
export default function SettingsCommands() {
  const t = useTranslations("settings");
  const locale = useLocale() as Locale;
  const chooseLocale = useChooseLocale();
  const [fullWidth, setFullWidth] = useAtom(atom_fullWidth);
  const [wordWrap, setWordWrap] = useAtom(atom_wordWrap);
  const [lineNumbers, setLineNumbers] = useAtom(atom_lineNumbers);
  const [showInvisibles, setShowInvisibles] = useAtom(atom_showInvisibles);
  const [vimMode, setVimMode] = useAtom(atom_vimMode);
  const [showWordCount, setShowWordCount] = useAtom(atom_showWordCount);
  const [typewriterSound, setTypewriterSound] = useAtom(atom_typewriterSound);
  const [typewriterLevel, setTypewriterLevel] = useAtom(atom_typewriterLevel);
  const [showOutline, setShowOutline] = useAtom(atom_showOutline);
  const [focusMode, setFocusMode] = useAtom(atom_focusMode);
  const [, setEditorFontFamily] = useAtom(atom_editorFontFamily);
  const [, setTextSize] = useAtom(atom_renderedFontSize);
  const [, setAutosaveMode] = useAtom(atom_autosaveMode);

  const currentSetting = t("commands.currentSetting");

  // "Enable Word Wrap" / "Disable Word Wrap", in both languages.
  const toggle = (
    id: string,
    setting: Toggle,
    on: boolean,
    set: (next: boolean) => void,
    keywords: string,
    extra: Partial<Command> = {},
  ): Command => {
    const verb = on ? "commands.disable" : "commands.enable";
    const label = t(verb, { setting: t(`commands.${setting}`) });
    const english = englishSettings(verb, { setting: englishSettings(`commands.${setting}`) });
    return { id, label, category: "Settings", keywords: withEnglishLabel(keywords, label, english), action: () => set(!on), ...extra };
  };

  const commands: Command[] = [
    toggle("toggle-full-width", "fullWidth", fullWidth, setFullWidth, "toggle editor layout wide column line length measure"),
    toggle("toggle-word-wrap", "wordWrap", wordWrap, setWordWrap, "toggle editor lines wrap"),
    toggle("toggle-line-numbers", "lineNumbers", lineNumbers, setLineNumbers, "toggle editor gutter"),
    toggle("toggle-invisibles", "invisibles", showInvisibles, setShowInvisibles, "toggle whitespace empty lines blank spaces tabs pilcrow"),
    toggle("toggle-word-count", "wordCount", showWordCount, setShowWordCount, "toggle words stats statistics length counter"),
    toggle("toggle-typewriter-sound", "typewriterSound", typewriterSound, setTypewriterSound, "toggle typing keys click clack audio noise mute"),
    // The sound's volume, one command each; Enable goes back to the last one.
    ...TYPEWRITER_OPTIONS.map(({ value }): Command => {
      const label = t("commands.typewriterLevel", { level: t(`options.typewriter.${value}`) });
      const english = englishSettings("commands.typewriterLevel", { level: englishSettings(`options.typewriter.${value}`) });
      return {
        id: `set-typewriter-sound-${value}`,
        label,
        category: "Settings",
        keywords: withEnglishLabel("typing keys click clack audio noise volume level louder quieter softer mute", label, english),
        disabledReason: typewriterLevel === value ? currentSetting : undefined,
        action: () => setTypewriterLevel(value),
      };
    }),
    toggle("toggle-outline", "outline", showOutline, setShowOutline, "toggle headings contents overview minimap toc view", {
      shortcut: formatShortcut("M", { shift: true }),
    }),
    toggle("toggle-vim-mode", "vimMode", vimMode, setVimMode, "toggle editor keybindings modal"),
    // What Focus dims while it is on, one command each; the current one is
    // disabled. (Focus itself is the shell's `toggle-focus`, ShellCommands.)
    ...FOCUS_OPTIONS.map(({ value }): Command => {
      const label = t("commands.focusDimming", { option: t(`options.focus.${value}`) });
      const english = englishSettings("commands.focusDimming", { option: englishSettings(`options.focus.${value}`) });
      return {
        id: `set-focus-${value}`,
        label,
        category: "Settings",
        keywords: withEnglishLabel("focus dim fade paragraph sentence typewriter flow writing", label, english),
        disabledReason: focusMode === value ? currentSetting : undefined,
        action: () => setFocusMode(value),
      };
    }),
    // Font names are names: the same in every language.
    ...FONTS.map(({ label: font, value }): Command => {
      const label = t("commands.editorFont", { font });
      return {
        id: `set-editor-font-${font.toLowerCase().replace(/\s+/g, "-")}`,
        label,
        category: "Settings",
        keywords: withEnglishLabel("typography appearance", label, englishSettings("commands.editorFont", { font })),
        action: () => setEditorFontFamily(value),
      };
    }),
    ...TEXT_SIZES.map(({ value }): Command => {
      const key = `options.textSize.${value}` as const;
      const label = t("commands.textSize", { size: t(key) });
      const english = englishSettings("commands.textSize", { size: englishSettings(key) });
      return {
        id: `set-text-size-${value}`,
        label,
        category: "Settings",
        keywords: withEnglishLabel("font typography appearance zoom bigger smaller", label, english),
        action: () => setTextSize(value),
      };
    }),
    ...(["afterDelay", "manual"] as const).map((value): Command => {
      const label = t("commands.autosave", { mode: t(`options.autosave.${value}`) });
      const english = englishSettings("commands.autosave", { mode: englishSettings(`options.autosave.${value}`) });
      return {
        id: `set-autosave-${value}`,
        label,
        category: "Settings",
        keywords: withEnglishLabel("save timing", label, english),
        action: () => setAutosaveMode(value),
      };
    }),
    // The app's language, each named in itself; the current one is disabled.
    ...LOCALES.map((option): Command => {
      const label = t("commands.language", { name: LOCALE_NAMES[option] });
      return {
        id: `set-language-${option}`,
        label,
        category: "Settings",
        keywords: withEnglishLabel("language sprache locale translate english deutsch german", label, englishSettings("commands.language", { name: LOCALE_NAMES[option] })),
        disabledReason: locale === option ? currentSetting : undefined,
        action: () => chooseLocale(option),
      };
    }),
  ];

  return <>{commands.map((command) => <RegisteredCommand key={command.id} command={command} />)}</>;
}
