"use client";

import { useAtom } from "jotai";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  atom_darkTheme,
  atom_keyboardShortcutsOpen,
  atom_lightTheme,
  atom_theme,
  type Theme,
} from "@/app/atoms/ui-atoms";
import { DARK_THEMES, LIGHT_THEMES, resolveDarkTheme, resolveLightTheme } from "@/app/theme-palettes";
import RegisteredCommands from "@/app/editor/components/editor-commands/RegisteredCommands";
import { englishCommon, englishPalette, withEnglishLabel } from "@/app/i18n/english";
import { FEEDBACK_EMAIL } from "@/app/utils/feedback-mail";
import { sendFeedback } from "@/app/utils/send-feedback";
import { type Command, useRegisterCommand } from "./CommandPaletteContext";
import { pageShortcutFor } from "./page-shortcuts";

const THEME_MODES: Theme[] = ["light", "dark", "system"];

// The commands named by a single message (`palette.commands.*`).
type CommandKey = `commands.${
  | "openWebsite" | "openEditor" | "openDocumentation" | "sendFeedback" | "openTools" | "openAllFiles" | "openTags"
  | "replaceInFiles" | "openTrash" | "openTasks" | "openTemplates" | "openSettings" | "showShortcuts"}`;

// The app-wide commands, registered once for every route (the editor adds
// its own on top): navigation, Settings, theme, keyboard shortcuts.
// Editor preferences live in SettingsCommands. Labels are in the app's
// language; each also matches its English label (withEnglishLabel).
export default function AppCommands() {
  const t = useTranslations("palette");
  const tTheme = useTranslations("common.theme");
  // A label in the app's language, and keywords that add its English one.
  const named = (key: CommandKey, keywords: string) => {
    const label = t(key);
    return { label, keywords: withEnglishLabel(keywords, label, englishPalette(key)) };
  };
  const pathname = usePathname() ?? "";
  const router = useRouter();
  const [theme, setTheme] = useAtom(atom_theme);
  const [lightTheme, setLightTheme] = useAtom(atom_lightTheme);
  const [darkTheme, setDarkTheme] = useAtom(atom_darkTheme);
  const [, setKeyboardShortcutsOpen] = useAtom(atom_keyboardShortcutsOpen);
  const inEditor = pathname.startsWith("/editor");

  // The marketing site's landing page: not part of writing, so the editor
  // leaves it out.
  useRegisterCommand(
    inEditor
      ? null
      : {
          id: "open-website",
          ...named("commands.openWebsite", "home start landing website site"),
          description: t("commands.websiteDescription"),
          category: "Navigation",
          opens: "page",
          disabledReason: pathname === "/" ? t("commands.alreadyWebsite") : undefined,
          action: () => router.push("/"),
        },
  );

  useRegisterCommand({
    id: "go-editor",
    ...named("commands.openEditor", "write notes vault"),
    description: t("commands.editorDescription"),
    category: "Navigation",
    opens: "page",
    disabledReason: pathname === "/editor" ? t("commands.alreadyEditor") : undefined,
    action: () => router.push("/editor"),
  });

  useRegisterCommand({
    id: "open-documentation",
    ...named("commands.openDocumentation", "docs help guide manual"),
    category: "Help",
    // A new tab, so the note you're writing stays where it is.
    opens: "tab",
    disabledReason: pathname === "/documentation" ? t("commands.alreadyDocumentation") : undefined,
    action: () => { window.open("/documentation", "_blank", "noopener"); },
  });

  // The user's own mail app, as the sidebar's Help menu does.
  useRegisterCommand({
    id: "send-feedback",
    ...named("commands.sendFeedback", "feedback contact email mail bug report idea suggestion support"),
    description: t("commands.feedbackDescription", { email: FEEDBACK_EMAIL }),
    category: "Help",
    action: sendFeedback,
  });

  // The free tools are their own site area, not part of writing: offered
  // everywhere but the editor.
  useRegisterCommand(
    inEditor
      ? null
      : {
          id: "open-tools",
          ...named("commands.openTools", "tools markdown table generator mermaid tokenizer token cost calculator price cleaner converter html"),
          description: t("commands.toolsDescription"),
          category: "Navigation",
          opens: "page",
          disabledReason: pathname === "/tools" ? t("commands.alreadyTools") : undefined,
          action: () => router.push("/tools"),
        },
  );

  // The editor's pages, from any route: the palette is the way around (the
  // sidebar holds only the vault's files and the note's outline). On the
  // editor itself Tasks and Templates come from its own commands, so they
  // aren't listed twice.
  type PageName = "files" | "tags" | "replace" | "trash" | "tasks" | "templates";
  const page = (id: string, key: CommandKey, name: PageName, href: string, keywords: string, onEditorToo = true): Command | null =>
    !onEditorToo && pathname === "/editor"
      ? null
      : {
          id,
          ...named(key, keywords),
          category: "Navigation",
          opens: "page",
          shortcut: pageShortcutFor(id),
          disabledReason: pathname.startsWith(href) ? t("commands.alreadyIn", { page: t(`commands.pages.${name}`) }) : undefined,
          action: () => router.push(href),
        };
  const pageCommands = [
    page("open-all-notes", "commands.openAllFiles", "files", "/editor/files", "files notes list library browse vault"),
    page("open-tags", "commands.openTags", "tags", "/editor/tags", "tags hashtags labels topics browse"),
    page("replace-in-files", "commands.replaceInFiles", "replace", "/editor/replace", "replace find rename substitute all files vault regex bulk"),
    page("open-trash", "commands.openTrash", "trash", "/editor/trash", "trash deleted restore put back recover bin"),
    page("go-tasks", "commands.openTasks", "tasks", "/editor/tasks", "tasks todos checklist", false),
    page("go-templates", "commands.openTemplates", "templates", "/editor/templates", "templates new template wizard examples manage", false),
  ].filter((command): command is Command => !!command);

  useRegisterCommand({
    id: "open-settings",
    ...named("commands.openSettings", "preferences configuration config"),
    category: "Settings",
    opens: "page",
    shortcut: pageShortcutFor("open-settings"),
    disabledReason: pathname === "/editor/settings" ? t("commands.alreadySettings") : undefined,
    action: () => router.push("/editor/settings"),
  });

  useRegisterCommand({
    id: "show-keyboard-shortcuts",
    ...named("commands.showShortcuts", "shortcuts hotkeys keybindings help"),
    category: "Help",
    action: () => setKeyboardShortcutsOpen(true),
  });

  // One command per theme; the current one is disabled.
  const themeCommands: Command[] = THEME_MODES.map((value) => {
    const label = t("commands.theme", { mode: tTheme(value) });
    return {
      id: `set-theme-${value}`,
      label,
      category: "Settings",
      keywords: withEnglishLabel("theme appearance color mode dark light system", label, englishPalette("commands.theme", { mode: englishCommon(`theme.${value}`) })),
      disabledReason: theme === value ? t("commands.currentTheme") : undefined,
      action: () => setTheme(value),
    };
  });

  // One command per palette of each mode, e.g. "Light Theme: Paper".
  const currentLight = resolveLightTheme(lightTheme);
  const currentDark = resolveDarkTheme(darkTheme);
  const paletteCommands: Command[] = [
    ...LIGHT_THEMES.map((palette): Command => {
      const label = t("commands.lightTheme", { name: palette.label });
      return {
        id: `set-light-theme-${palette.value}`,
        label,
        description: t("commands.lightThemeDescription", { description: tTheme(`palettes.${palette.value}`) }),
        category: "Settings",
        keywords: withEnglishLabel("theme palette appearance colors light", label, englishPalette("commands.lightTheme", { name: palette.label })),
        disabledReason: currentLight === palette.value ? t("commands.currentLightTheme") : undefined,
        action: () => setLightTheme(palette.value),
      };
    }),
    ...DARK_THEMES.map((palette): Command => {
      const label = t("commands.darkTheme", { name: palette.label });
      return {
        id: `set-dark-theme-${palette.value}`,
        label,
        description: t("commands.darkThemeDescription", { description: tTheme(`palettes.${palette.value}`) }),
        category: "Settings",
        keywords: withEnglishLabel("theme palette appearance colors dark", label, englishPalette("commands.darkTheme", { name: palette.label })),
        disabledReason: currentDark === palette.value ? t("commands.currentDarkTheme") : undefined,
        action: () => setDarkTheme(palette.value),
      };
    }),
  ];

  return <RegisteredCommands commands={[...pageCommands, ...themeCommands, ...paletteCommands]} />;
}
