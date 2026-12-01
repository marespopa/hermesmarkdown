"use client";

import React from "react";
import { useAtom } from "jotai";
import { useTranslations } from "next-intl";
import { HiOutlineDesktopComputer, HiOutlineMoon, HiOutlineSun } from "react-icons/hi";
import {
  atom_codeFontFamily,
  atom_darkTheme,
  atom_editorFontFamily,
  atom_lightTheme,
  atom_renderedFontSize,
  atom_theme,
  type Theme,
} from "@/app/atoms/atoms";
import { atom_fullWidth } from "@/app/atoms/ui-atoms";
import Toggle from "@/app/components/Toggle";
import { DARK_THEMES, LIGHT_THEMES, resolveDarkTheme, resolveLightTheme } from "@/app/theme-palettes";
import FontPicker from "../components/FontPicker";
import ThemePicker from "../components/ThemePicker";
import { SegmentedControl, SettingGroup, SettingItem } from "../components/SettingControls";
import { CODE_FONTS, FONTS, TEXT_SIZES } from "../font-options";

const THEME_MODES: { value: Theme; Icon: React.ComponentType<{ size?: number }> }[] = [
  { value: "light", Icon: HiOutlineSun },
  { value: "dark", Icon: HiOutlineMoon },
  { value: "system", Icon: HiOutlineDesktopComputer },
];

// Settings → Appearance: Theme (mode, then the palette that mode uses — both
// light and dark palettes only under System, since either may show) and
// Typography (font, code font, text size, full width) groups.
export default function AppearanceSettings() {
  const t = useTranslations("settings.appearance");
  const tTheme = useTranslations("common.theme");
  const tOptions = useTranslations("settings.options");
  const themeOptions = THEME_MODES.map((mode) => ({ ...mode, label: tTheme(mode.value) }));
  const textSizes = TEXT_SIZES.map(({ value }) => ({ value, label: tOptions(`textSize.${value}`) }));
  const codeFonts = CODE_FONTS.map((font) => (font.label === "System" ? { ...font, label: tOptions("codeFontSystem") } : font));
  const [theme, setTheme] = useAtom(atom_theme);
  const [lightTheme, setLightTheme] = useAtom(atom_lightTheme);
  const [darkTheme, setDarkTheme] = useAtom(atom_darkTheme);
  const [editorFontFamily, setEditorFontFamily] = useAtom(atom_editorFontFamily);
  const [codeFontFamily, setCodeFontFamily] = useAtom(atom_codeFontFamily);
  const [textSize, setTextSize] = useAtom(atom_renderedFontSize);
  const [fullWidth, setFullWidth] = useAtom(atom_fullWidth);

  return (
    <>
      <SettingGroup title={t("themeGroup")}>
        <SettingItem
          label={t("theme")}
          description={t("themeDescription")}
          control={<SegmentedControl options={themeOptions} value={theme} onChange={setTheme} />}
        />
        {theme !== "dark" && (
          <SettingItem
            label={theme === "system" ? t("lightColors") : t("colors")}
            description={theme === "system" ? t("lightColorsDescription") : t("lightPaletteDescription")}
            layout="stack"
            control={<ThemePicker themes={LIGHT_THEMES} value={resolveLightTheme(lightTheme)} onChange={setLightTheme} />}
          />
        )}
        {theme !== "light" && (
          <SettingItem
            label={theme === "system" ? t("darkColors") : t("colors")}
            description={theme === "system" ? t("darkColorsDescription") : t("darkPaletteDescription")}
            layout="stack"
            control={<ThemePicker themes={DARK_THEMES} value={resolveDarkTheme(darkTheme)} onChange={setDarkTheme} />}
          />
        )}
      </SettingGroup>
      <SettingGroup title={t("typographyGroup")}>
        <SettingItem
          label={t("font")}
          description={t("fontDescription")}
          layout="stack"
          control={<FontPicker fonts={FONTS} value={editorFontFamily} onChange={setEditorFontFamily} previewText={t("fontPreview")} />}
        />
        <SettingItem
          label={t("codeFont")}
          description={t("codeFontDescription")}
          layout="stack"
          control={
            <FontPicker fonts={codeFonts} value={codeFontFamily} onChange={setCodeFontFamily} previewText="const x = 0x1F; // =>" />
          }
        />
        <SettingItem
          label={t("textSize")}
          description={t("textSizeDescription")}
          layout="stack"
          control={<SegmentedControl options={textSizes} value={textSize} onChange={setTextSize} />}
        />
        <SettingItem
          label={t("fullWidth")}
          description={t("fullWidthDescription")}
          control={<Toggle variant="soft" active={fullWidth} onChange={setFullWidth} label={t("fullWidthToggle")} />}
        />
      </SettingGroup>
    </>
  );
}
