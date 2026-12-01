"use client";

import React from "react";
import { useAtom } from "jotai";
import { useTranslations } from "next-intl";
import { atom_vimMode } from "@/app/atoms/atoms";
import { atom_focusMode, atom_showOutline, atom_showWordCount, atom_typewriterLevel, type FocusMode, type TypewriterLevel } from "@/app/atoms/ui-atoms";
import { formatShortcut } from "@/app/utils/platform";
import Toggle from "@/app/components/Toggle";
import { SelectControl, SettingGroup, SettingItem } from "../components/SettingControls";
import { FOCUS_OPTIONS } from "../focus-options";
import { TYPEWRITER_OPTIONS } from "../typewriter-options";

// Settings → Editor: the Writing group (Vim mode, Focus Dimming, Word Count,
// Typewriter Sound) and the View group (Outline). Word wrap, line numbers,
// and invisibles are command-palette toggles only (SettingsCommands).
export default function EditorSettings() {
  const t = useTranslations("settings.editor");
  const tOptions = useTranslations("settings.options");
  const [vimMode, setVimMode] = useAtom(atom_vimMode);
  const [focusMode, setFocusMode] = useAtom(atom_focusMode);
  const [showWordCount, setShowWordCount] = useAtom(atom_showWordCount);
  const [showOutline, setShowOutline] = useAtom(atom_showOutline);
  const [typewriterLevel, setTypewriterLevel] = useAtom(atom_typewriterLevel);

  return (
    <>
      <SettingGroup title={t("writingGroup")}>
        <SettingItem
          label={t("vimMode")}
          description={t("vimModeDescription")}
          control={<Toggle variant="soft" active={vimMode} onChange={setVimMode} />}
        />
        <SettingItem
          label={t("focusDimming")}
          description={t("focusDimmingDescription")}
          control={
            <SelectControl value={focusMode} onChange={(value) => setFocusMode(value as FocusMode)} ariaLabel={t("focusDimming")}>
              {FOCUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{tOptions(`focus.${option.value}`)}</option>
              ))}
            </SelectControl>
          }
        />
        <SettingItem
          label={t("wordCount")}
          description={t("wordCountDescription")}
          control={<Toggle variant="soft" active={showWordCount} onChange={setShowWordCount} label={t("wordCountToggle")} />}
        />
        <SettingItem
          label={t("typewriterSound")}
          description={t("typewriterSoundDescription")}
          control={
            <SelectControl value={typewriterLevel} onChange={(value) => setTypewriterLevel(value as TypewriterLevel)} ariaLabel={t("typewriterSound")}>
              {TYPEWRITER_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{tOptions(`typewriter.${option.value}`)}</option>
              ))}
            </SelectControl>
          }
        />
      </SettingGroup>
      <SettingGroup title={t("viewGroup")}>
        <SettingItem
          label={t("outline")}
          description={t("outlineDescription", { shortcut: formatShortcut("M", { shift: true }) })}
          control={<Toggle variant="soft" active={showOutline} onChange={setShowOutline} label={t("outline")} />}
        />
      </SettingGroup>
    </>
  );
}
