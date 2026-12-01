import type { Command } from "@/app/components/CommandPalette/CommandPaletteContext";
import { normalizePrivacyLevel, type PrivacyLevel } from "@/app/utils/note-display";
import type { EditorCommandContext } from "./use-editor-command-context";

const KEYWORDS = "privacy private screen share recording mask hide";

// Each level's label and description are `editor.commands.<key>` and `<key>Description`.
const PRIVACY_MODE_COMMANDS: { id: string; key: "privacyMask" | "privacyHide"; level: PrivacyLevel }[] = [
  { id: "privacy-mode-show-title", key: "privacyMask", level: "show_title" },
  { id: "privacy-mode-hidden", key: "privacyHide", level: "hidden" },
];

// Privacy Mode levels (persisted) plus the session-only editor reveal.
export function buildPrivacyCommands(context: EditorCommandContext): Command[] {
  const { t } = context;
  const current = normalizePrivacyLevel(context.privacyLevel);
  const levelCommands: Command[] = PRIVACY_MODE_COMMANDS.map(({ id, key, level }) => ({
    id,
    label: t(`commands.${key}`),
    description: t(`commands.${key}Description`),
    category: "Privacy",
    keywords: KEYWORDS,
    disabledReason: level === current ? t("commands.currentMode") : undefined,
    action: () => context.setPrivacyLevel(level),
  }));

  const revealAll = context.revealAllPrivate;
  return [
    ...levelCommands,
    {
      id: "reveal-private-session",
      label: revealAll ? t("commands.hidePrivate") : t("commands.showPrivate"),
      description: revealAll
        ? t("commands.hidePrivateDescription")
        : t("commands.showPrivateDescription"),
      category: "Privacy",
      keywords: `${KEYWORDS} reveal veil unlock`,
      action: () => {
        if (revealAll) {
          // Also forget per-note reveals, so open private notes veil again on their next mount.
          context.setRevealedPrivatePaths(new Set<string>());
          context.setRevealAllPrivate(false);
        } else {
          context.setRevealAllPrivate(true);
        }
      },
    },
  ];
}
